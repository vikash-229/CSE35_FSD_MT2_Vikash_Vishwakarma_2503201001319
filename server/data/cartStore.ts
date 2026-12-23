/**
 * server/data/cartStore.ts
 * ---------------------------------------------------------------------------
 * In-memory shopping cart data store.
 *
 * NOTE FOR BEGINNERS:
 * Cart items are kept in JavaScript memory (`Map`) inside the Express process.
 * Because it is in memory, the cart resets whenever the server restarts.
 * Keeping all read/write logic isolated in this module makes it easy to swap
 * in PostgreSQL, MongoDB, or Firestore later without changing controllers.
 */

export interface CartRecord {
  productId: number;
  title: string;
  price: number;
  discountPercentage: number;
  category: string;
  brand: string;
  thumbnail: string;
  stock: number;
  quantity: number;
  addedAt: string;
  updatedAt: string;
}

export interface CartSummary {
  totalUniqueProducts: number;
  totalQuantity: number;
  subtotal: number;
  estimatedShipping: number;
  estimatedTax: number;
  totalCartValue: number;
  totalAmount: number;
  freeShippingThreshold: number;
  amountUntilFreeShipping: number;
}

const FREE_SHIPPING_THRESHOLD = 2499;
const STANDARD_SHIPPING_FEE = 149;
const TAX_RATE = 0.08;

/**
 * Helper to round INR currency values cleanly to the nearest whole rupee.
 */
function roundCurrency(value: number): number {
  return Math.round(value);
}

const itemsMap = new Map<number, CartRecord>();

/**
 * Returns all cart records ordered from most recently added to oldest.
 */
export function getAllCartItems(): CartRecord[] {
  return Array.from(itemsMap.values()).sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  );
}

/**
 * Retrieves a single cart record by product ID.
 */
export function getCartItemById(productId: number): CartRecord | undefined {
  return itemsMap.get(productId);
}

/**
 * Adds a product to the cart, or increments its quantity if it already exists.
 * Prevents duplicate entries for the same productId.
 */
export function upsertCartItem(
  item: Omit<CartRecord, 'addedAt' | 'updatedAt'>,
): { record: CartRecord; isNew: boolean } {
  const existing = itemsMap.get(item.productId);
  const now = new Date().toISOString();

  if (existing) {
    const nextQuantity = existing.quantity + item.quantity;
    const updated: CartRecord = {
      ...existing,
      price: item.price,
      title: item.title,
      thumbnail: item.thumbnail,
      stock: item.stock,
      discountPercentage: item.discountPercentage,
      quantity: nextQuantity,
      updatedAt: now,
    };
    itemsMap.set(item.productId, updated);
    return { record: updated, isNew: false };
  }

  const created: CartRecord = {
    ...item,
    addedAt: now,
    updatedAt: now,
  };
  itemsMap.set(item.productId, created);
  return { record: created, isNew: true };
}

/**
 * Replaces the quantity for an existing cart record.
 */
export function updateCartItemQuantity(
  productId: number,
  quantity: number,
): CartRecord | undefined {
  const existing = itemsMap.get(productId);
  if (!existing) {
    return undefined;
  }

  const updated: CartRecord = {
    ...existing,
    quantity,
    updatedAt: new Date().toISOString(),
  };
  itemsMap.set(productId, updated);
  return updated;
}

/**
 * Removes a single product from the cart.
 */
export function removeCartItem(productId: number): CartRecord | undefined {
  const existing = itemsMap.get(productId);
  if (!existing) {
    return undefined;
  }
  itemsMap.delete(productId);
  return existing;
}

/**
 * Removes every item from the shopping cart and returns how many were cleared.
 */
export function clearAllCartItems(): number {
  const count = itemsMap.size;
  itemsMap.clear();
  return count;
}

/**
 * Computes derived cart totals and summary values.
 */
export function computeCartSummary(): CartSummary {
  const items = getAllCartItems();
  const totalUniqueProducts = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );

  const qualifiesForFreeShipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD;
  const estimatedShipping = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const estimatedTax = roundCurrency(subtotal * TAX_RATE);
  const totalAmount = roundCurrency(subtotal + estimatedShipping + estimatedTax);
  const amountUntilFreeShipping =
    subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : roundCurrency(FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    totalUniqueProducts,
    totalQuantity,
    subtotal,
    estimatedShipping,
    estimatedTax,
    // Keep both keys so consumers expecting either totalCartValue or totalAmount work seamlessly.
    totalCartValue: totalAmount,
    totalAmount,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountUntilFreeShipping,
  };
}
