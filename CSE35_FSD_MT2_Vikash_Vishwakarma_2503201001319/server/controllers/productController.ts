/**
 * server/controllers/productController.ts
 * ---------------------------------------------------------------------------
 * Handles HTTP request validation and JSON responses for all /products routes.
 */

import type { Request, Response } from 'express';
import {
  UpstreamApiError,
  fetchAllProducts,
  fetchProductById,
  searchProductsByKeyword,
} from '../services/productService.ts';

/**
 * Parses and validates a positive integer route parameter.
 */
function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value <= 0) {
    return null;
  }
  return value;
}

/**
 * GET /products
 * Returns all products from DummyJSON via Express (supports optional ?limit= & ?skip=).
 */
export async function getProducts(req: Request, res: Response): Promise<void> {
  try {
    const rawLimit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const rawSkip = typeof req.query.skip === 'string' ? Number(req.query.skip) : undefined;

    if (rawLimit !== undefined && (!Number.isInteger(rawLimit) || rawLimit < 0 || rawLimit > 500)) {
      res.status(400).json({
        success: false,
        message: 'Query parameter "limit" must be an integer between 0 and 500 (0 returns all products).',
      });
      return;
    }

    if (rawSkip !== undefined && (!Number.isInteger(rawSkip) || rawSkip < 0)) {
      res.status(400).json({
        success: false,
        message: 'Query parameter "skip" must be a non-negative integer.',
      });
      return;
    }

    const result = await fetchAllProducts({ limit: rawLimit, skip: rawSkip });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    const status = error instanceof UpstreamApiError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : 'Failed to fetch products.';
    res.status(status).json({ success: false, message });
  }
}

/**
 * GET /products/search?q=phone
 * Searches products by title, brand, category, or keyword via DummyJSON.
 */
export async function searchProducts(req: Request, res: Response): Promise<void> {
  try {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (!rawQuery) {
      res.status(400).json({
        success: false,
        message: 'Search query parameter "q" is required (e.g., /products/search?q=phone).',
      });
      return;
    }

    if (rawQuery.length > 100) {
      res.status(400).json({
        success: false,
        message: 'Search query must be 100 characters or fewer.',
      });
      return;
    }

    const result = await searchProductsByKeyword(rawQuery);
    res.status(200).json({
      success: true,
      query: rawQuery,
      ...result,
    });
  } catch (error) {
    const status = error instanceof UpstreamApiError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : 'Failed to search products.';
    res.status(status).json({ success: false, message });
  }
}

/**
 * GET /products/:id
 * Returns a single product by its numeric ID.
 */
export async function getProductById(req: Request, res: Response): Promise<void> {
  try {
    const id = parsePositiveInt(req.params.id);

    if (id === null) {
      res.status(400).json({
        success: false,
        message: 'Invalid product ID. ID must be a positive integer.',
      });
      return;
    }

    const product = await fetchProductById(id);
    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    const status = error instanceof UpstreamApiError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : 'Failed to fetch product.';
    res.status(status).json({ success: false, message });
  }
}
