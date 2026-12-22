import {
  createOrder,
  listUserOrders,
  getOrderById,
} from '../services/order.service.js';

export const createOrderHandler = async (req, res, next) => {
  try {
    const order = await createOrder(req.user.id, req.validatedBody);
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const listOrdersHandler = async (req, res, next) => {
  try {
    const orders = await listUserOrders(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Orders fetched successfully',
      data: {
        orders,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderHandler = async (req, res, next) => {
  try {
    const order = await getOrderById(req.user.id, req.validatedParams.id);
    res.status(200).json({
      success: true,
      message: 'Order fetched successfully',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};
