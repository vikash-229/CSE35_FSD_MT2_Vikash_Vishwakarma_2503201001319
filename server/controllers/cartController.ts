/**
 * server/controllers/cartController.ts
 * ---------------------------------------------------------------------------
 * Handles HTTP validation and business logic for all /cart REST API routes.
 * Authoritative product metadata (price, title, stock, image) is always loaded
 * from DummyJSON on the server rather than trusting client-supplied prices.
 */

import type { Request, Response } from 'express';
import {
  clearAllCartItems,
  computeCartSummary,
  getAllCartItems,
  getCartItemById,
  removeCartItem,
  updateCartItemQuantity,
  upsertCartItem,
} from '../data/cartStore.ts';
import { UpstreamApiError, fetchProductById } from '../services/productService.ts';

const MAX_ITEM_QUANTITY = 99;

function parsePositiveInt(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) && raw > 0 ? raw : null;
  }
  if (typeof raw === 'string' && /^\d+$/.test(raw)) {
    const parsed = Number(raw);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

/**
 * GET /cart
 * Retrieves all items currently stored in the backend cart along with summary totals.
 */
export function getCart(_req: Request, res: Response): void {
  const items = getAllCartItems();
  const summary = computeCartSummary();

  res.status(200).json({
    success: true,
    items,
    summary,
  });
}

/**
 * GET /cart/summary
 * Returns total unique products, total quantity, subtotal, shipping, tax, and total cart value.
 */
export function getCartSummary(_req: Request, res: Response): void {
  const summary = computeCartSummary();

  res.status(200).json({
    success: true,
    ...summary,
  });
}

/**
 * POST /cart
 * Body: { productId: number, quantity?: number }
 * Adds a product to the cart or increases quantity if the product is already present.
 */
export async function addToCart(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({
        success: false,
        message: 'Request body must be a JSON object with "productId".',
      });
      return;
    }

    const productId = parsePositiveInt(body.productId);
    if (productId === null) {
      res.status(400).json({
        success: false,
        message: 'A valid positive integer "productId" is required.',
      });
      return;
    }

    const quantity =
      body.quantity === undefined ? 1 : parsePositiveInt(body.quantity);
    if (quantity === null || quantity > MAX_ITEM_QUANTITY) {
      res.status(400).json({
        success: false,
        message: `Quantity must be an integer between 1 and ${MAX_ITEM_QUANTITY}.`,
      });
      return;
    }

    // Fetch authoritative product details from DummyJSON on the server.
    const product = await fetchProductById(productId);
    const existing = getCartItemById(productId);
    const projectedQuantity = (existing?.quantity ?? 0) + quantity;

    if (product.stock <= 0) {
      res.status(400).json({
        success: false,
        message: `"${product.title}" is currently out of stock.`,
      });
      return;
    }

    if (projectedQuantity > product.stock) {
      res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit${product.stock === 1 ? '' : 's'} of "${product.title}" available in stock.`,
      });
      return;
    }

    if (projectedQuantity > MAX_ITEM_QUANTITY) {
      res.status(400).json({
        success: false,
        message: `Maximum quantity per item is ${MAX_ITEM_QUANTITY}.`,
      });
      return;
    }

    const { record, isNew } = upsertCartItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage,
      category: product.category,
      brand: product.brand,
      thumbnail: product.thumbnail,
      stock: product.stock,
      quantity,
    });

    res.status(isNew ? 201 : 200).json({
      success: true,
      message: isNew
        ? `Added "${product.title}" to cart.`
        : `Updated "${product.title}" quantity to ${record.quantity}.`,
      item: record,
      items: getAllCartItems(),
      summary: computeCartSummary(),
    });
  } catch (error) {
    const status = error instanceof UpstreamApiError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : 'Failed to add item to cart.';
    res.status(status).json({ success: false, message });
  }
}

/**
 * PUT /cart/:id
 * Body: { quantity: number }
 * Updates the quantity of an existing cart item.
 */
export function updateCartItem(req: Request, res: Response): void {
  const productId = parsePositiveInt(req.params.id);
  if (productId === null) {
    res.status(400).json({
      success: false,
      message: 'Invalid cart item ID. ID must be a positive integer.',
    });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const quantity = body ? parsePositiveInt(body.quantity) : null;
  if (quantity === null || quantity > MAX_ITEM_QUANTITY) {
    res.status(400).json({
      success: false,
      message: `Quantity must be an integer between 1 and ${MAX_ITEM_QUANTITY}. To remove an item, call DELETE /cart/${productId}.`,
    });
    return;
  }

  const existing = getCartItemById(productId);
  if (!existing) {
    res.status(404).json({
      success: false,
      message: `Cart item with product ID ${productId} was not found.`,
    });
    return;
  }

  if (existing.stock > 0 && quantity > existing.stock) {
    res.status(400).json({
      success: false,
      message: `Only ${existing.stock} unit${existing.stock === 1 ? '' : 's'} of "${existing.title}" available in stock.`,
    });
    return;
  }

  const updated = updateCartItemQuantity(productId, quantity);
  res.status(200).json({
    success: true,
    message: `Updated "${existing.title}" quantity to ${quantity}.`,
    item: updated,
    items: getAllCartItems(),
    summary: computeCartSummary(),
  });
}

/**
 * DELETE /cart/:id
 * Removes a single product from the shopping cart.
 */
export function deleteCartItem(req: Request, res: Response): void {
  const productId = parsePositiveInt(req.params.id);
  if (productId === null) {
    res.status(400).json({
      success: false,
      message: 'Invalid cart item ID. ID must be a positive integer.',
    });
    return;
  }

  const removed = removeCartItem(productId);
  if (!removed) {
    res.status(404).json({
      success: false,
      message: `Cart item with product ID ${productId} was not found.`,
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: `Removed "${removed.title}" from cart.`,
    removedItem: removed,
    items: getAllCartItems(),
    summary: computeCartSummary(),
  });
}

/**
 * DELETE /cart
 * Clears all products from the shopping cart.
 */
export function clearCart(_req: Request, res: Response): void {
  const removedCount = clearAllCartItems();

  res.status(200).json({
    success: true,
    message:
      removedCount === 0
        ? 'Cart is already empty.'
        : `Cleared ${removedCount} item${removedCount === 1 ? '' : 's'} from cart.`,
    removedCount,
    items: [],
    summary: computeCartSummary(),
  });
}
