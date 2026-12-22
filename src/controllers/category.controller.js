import {
  listCategories,
  getCategoryById,
} from '../services/category.service.js';

export const getCategories = async (_req, res, next) => {
  try {
    const categories = await listCategories();
    res.status(200).json({
      success: true,
      message: 'Categories fetched successfully',
      data: {
        categories,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCategory = async (req, res, next) => {
  try {
    const category = await getCategoryById(req.validatedParams.id);
    res.status(200).json({
      success: true,
      message: 'Category fetched successfully',
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};
