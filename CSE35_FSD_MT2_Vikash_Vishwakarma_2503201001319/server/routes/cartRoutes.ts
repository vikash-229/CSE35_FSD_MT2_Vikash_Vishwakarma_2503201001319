/**
 * server/routes/cartRoutes.ts
 * ---------------------------------------------------------------------------
 * IMPORTANT: "/summary" MUST be registered BEFORE "/:id" so Express routes
 * GET /cart/summary cleanly to the summary handler.
 */

import { Router } from 'express';
import {
  addToCart,
  clearCart,
  deleteCartItem,
  getCart,
  getCartSummary,
  updateCartItem,
} from '../controllers/cartController.ts';

const cartRoutes = Router();

cartRoutes.get('/summary', getCartSummary);
cartRoutes.get('/', getCart);
cartRoutes.post('/', addToCart);
cartRoutes.put('/:id', updateCartItem);
cartRoutes.delete('/:id', deleteCartItem);
cartRoutes.delete('/', clearCart);

export default cartRoutes;
