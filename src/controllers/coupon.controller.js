import { validateCartCoupon } from '../services/coupon.service.js';

export const validateCouponHandler = async (req, res, next) => {
  try {
    const result = await validateCartCoupon(req.user.id, req.validatedBody.code);
    res.status(200).json({
      success: true,
      message: 'Coupon is valid',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
