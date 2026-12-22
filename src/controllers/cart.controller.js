import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../services/cart.service.js';

export const getCartHandler = async (req, res, next) => {
  try {
    const cart = await getCart(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Cart fetched successfully',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const addCartItemHandler = async (req, res, next) => {
  try {
    const cart = await addCartItem(req.user.id, req.validatedBody);
    res.status(201).json({
      success: true,
      message: 'Item added to cart',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItemHandler = async (req, res, next) => {
  try {
    const cart = await updateCartItem(
      req.user.id,
      req.validatedParams.productId,
      req.validatedBody.quantity
    );
    res.status(200).json({
      success: true,
      message: 'Cart item updated',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const removeCartItemHandler = async (req, res, next) => {
  try {
    const cart = await removeCartItem(req.user.id, req.validatedParams.productId);
    res.status(200).json({
      success: true,
      message: 'Cart item removed',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const clearCartHandler = async (req, res, next) => {
  try {
    const cart = await clearCart(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Cart cleared',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};
