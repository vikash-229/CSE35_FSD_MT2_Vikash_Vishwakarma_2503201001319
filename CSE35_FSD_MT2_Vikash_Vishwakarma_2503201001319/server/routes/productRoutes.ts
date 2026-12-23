/**
 * server/routes/productRoutes.ts
 * ---------------------------------------------------------------------------
 * IMPORTANT: "/search" MUST be registered BEFORE "/:id" so Express does not
 * interpret the word "search" as a product ID parameter.
 */

import { Router } from 'express';
import {
  getProductById,
  getProducts,
  searchProducts,
} from '../controllers/productController.ts';

const productRoutes = Router();

productRoutes.get('/', getProducts);
productRoutes.get('/search', searchProducts);
productRoutes.get('/:id', getProductById);

export default productRoutes;
