import express from 'express';
import { body, validationResult } from 'express-validator';
import Category from '../models/Category.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Default categories for new users
const defaultCategories = [
  { name: 'Food & Dining', icon: '🍽️', color: '#FF6B6B', type: 'expense' },
  { name: 'Transportation', icon: '🚗', color: '#4ECDC4', type: 'expense' },
  { name: 'Shopping', icon: '🛍️', color: '#45B7D1', type: 'expense' },
  { name: 'Entertainment', icon: '🎬', color: '#96CEB4', type: 'expense' },
  { name: 'Bills & Utilities', icon: '💡', color: '#FFEAA7', type: 'expense' },
  { name: 'Healthcare', icon: '🏥', color: '#DDA0DD', type: 'expense' },
  { name: 'Education', icon: '📚', color: '#98D8C8', type: 'expense' },
  { name: 'Travel', icon: '✈️', color: '#F7DC6F', type: 'expense' },
  { name: 'Salary', icon: '💰', color: '#82E0AA', type: 'income' },
  { name: 'Freelance', icon: '💼', color: '#85C1E9', type: 'income' },
  { name: 'Investment', icon: '📈', color: '#F8C471', type: 'income' },
  { name: 'Other Income', icon: '💵', color: '#BB8FCE', type: 'income' }
];

// @route   GET /api/categories
// @desc    Get all categories for a user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const categories = await Category.find({ user: req.user._id }).sort({ type: 1, name: 1 });
    
    // If user has no categories, create default ones
    if (categories.length === 0) {
      const newCategories = defaultCategories.map(cat => ({
        ...cat,
        user: req.user._id,
        isDefault: true
      }));
      
      await Category.insertMany(newCategories);
      const createdCategories = await Category.find({ user: req.user._id }).sort({ type: 1, name: 1 });
      return res.json(createdCategories);
    }
    
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private
router.post('/', auth, [
  body('name').trim().isLength({ min: 1, max: 30 }).withMessage('Category name is required and must be less than 30 characters'),
  body('icon').optional().isLength({ max: 10 }).withMessage('Icon cannot exceed 10 characters'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Color must be a valid hex color'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, icon, color, type } = req.body;

    // Check if category already exists for this user
    const existingCategory = await Category.findOne({ name, user: req.user._id });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }

    const category = new Category({
      name,
      icon: icon || '💰',
      color: color || '#3B82F6',
      type,
      user: req.user._id
    });

    await category.save();
    res.status(201).json({
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private
router.put('/:id', auth, [
  body('name').optional().trim().isLength({ min: 1, max: 30 }).withMessage('Category name must be less than 30 characters'),
  body('icon').optional().isLength({ max: 10 }).withMessage('Icon cannot exceed 10 characters'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Color must be a valid hex color'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const category = await Category.findOne({ _id: req.params.id, user: req.user._id });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if updating name would create a duplicate
    if (req.body.name && req.body.name !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: req.body.name, 
        user: req.user._id,
        _id: { $ne: req.params.id }
      });
      if (existingCategory) {
        return res.status(400).json({ message: 'Category with this name already exists' });
      }
    }

    Object.assign(category, req.body);
    await category.save();

    res.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, user: req.user._id });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if category is being used by any expenses
    const Expense = (await import('../models/Expense.js')).default;
    const expenseCount = await Expense.countDocuments({ category: req.params.id });
    
    if (expenseCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete category. It is being used by ${expenseCount} expense(s). Please reassign or delete those expenses first.` 
      });
    }

    // Check if category is being used by any budgets
    const Budget = (await import('../models/Budget.js')).default;
    const budgetCount = await Budget.countDocuments({ category: req.params.id });
    
    if (budgetCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete category. It is being used by ${budgetCount} budget(s). Please delete or update those budgets first.` 
      });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/categories/stats
// @desc    Get category usage statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const Expense = (await import('../models/Expense.js')).default;
    const Budget = (await import('../models/Budget.js')).default;
    
    const categories = await Category.find({ user: req.user._id });
    const stats = [];

    for (const category of categories) {
      const expenseCount = await Expense.countDocuments({ category: category._id });
      const budgetCount = await Budget.countDocuments({ category: category._id });
      
      // Get total amount spent in this category
      const totalSpent = await Expense.aggregate([
        { $match: { category: category._id, type: 'expense' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      stats.push({
        category: {
          id: category._id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          type: category.type
        },
        usage: {
          expenseCount,
          budgetCount,
          totalSpent: totalSpent.length > 0 ? totalSpent[0].total : 0
        }
      });
    }

    res.json(stats);
  } catch (error) {
    console.error('Category stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
