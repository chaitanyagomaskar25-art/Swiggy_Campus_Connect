import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as cartService from '../services/cartService.js';

const router = Router();

router.use(protect);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const cart = await cartService.getCart(req.user._id);
    res.status(200).json({ success: true, data: cart });
  })
);

router.post(
  '/items',
  asyncHandler(async (req, res) => {
    const cart = await cartService.addItemToCart(req.user._id, req.body);
    res.status(200).json({ success: true, data: cart });
  })
);

router.patch(
  '/items/:foodItemId',
  asyncHandler(async (req, res) => {
    const cart = await cartService.updateCartItemQty(
      req.user._id,
      req.params.foodItemId,
      req.body.qty
    );
    res.status(200).json({ success: true, data: cart });
  })
);

router.delete(
  '/items/:foodItemId',
  asyncHandler(async (req, res) => {
    const cart = await cartService.removeCartItem(req.user._id, req.params.foodItemId);
    res.status(200).json({ success: true, data: cart });
  })
);

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    const cart = await cartService.clearCart(req.user._id);
    res.status(200).json({ success: true, data: cart });
  })
);

export default router;
