import express from 'express';
import { body, validationResult, query } from 'express-validator';
import Expense from '../models/Expense.js';
import Category from '../models/Category.js';
import Budget from '../models/Budget.js';
import auth from '../middleware/auth.js';
import moment from 'moment';

const router = express.Router();

// @route   GET /api/expenses
// @desc    Get all expenses for a user
// @access  Private
router.get('/', auth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('category').optional().isMongoId().withMessage('Invalid category ID'),
  query('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date format'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { user: req.user._id };
    
    if (req.query.category) filter.category = req.query.category;
    if (req.query.type) filter.type = req.query.type;
    
    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
    }

    const expenses = await Expense.find(filter)
      .populate('category', 'name icon color type')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Expense.countDocuments(filter);

    res.json({
      expenses,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/expenses/stats
// @desc    Get expense statistics
// @access  Private
router.get('/stats', auth, [
  query('period').optional().isIn(['week', 'month', 'year', 'custom']).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date format'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let startDate, endDate;
    const period = req.query.period || 'month';

    if (period === 'custom') {
      startDate = new Date(req.query.startDate);
      endDate = new Date(req.query.endDate);
    } else {
      const now = moment();
      switch (period) {
        case 'week':
          startDate = now.startOf('week').toDate();
          endDate = now.endOf('week').toDate();
          break;
        case 'month':
          startDate = now.startOf('month').toDate();
          endDate = now.endOf('month').toDate();
          break;
        case 'year':
          startDate = now.startOf('year').toDate();
          endDate = now.endOf('year').toDate();
          break;
      }
    }

    const filter = {
      user: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    };

    // Get total income and expenses
    const totals = await Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Get expenses by category
    const expensesByCategory = await Expense.aggregate([
      { $match: { ...filter, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $project: {
          category: '$category.name',
          icon: '$category.icon',
          color: '$category.color',
          total: 1,
          count: 1
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Get daily spending for the period
    const dailySpending = await Expense.aggregate([
      { $match: { ...filter, type: 'expense' } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            day: { $dayOfMonth: '$date' }
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    const income = totals.find(t => t._id === 'income')?.total || 0;
    const expenses = totals.find(t => t._id === 'expense')?.total || 0;

    res.json({
      period,
      startDate,
      endDate,
      summary: {
        income,
        expenses,
        net: income - expenses
      },
      expensesByCategory,
      dailySpending
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/expenses
// @desc    Create a new expense
// @access  Private
router.post('/', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('description').trim().isLength({ min: 1, max: 200 }).withMessage('Description is required and must be less than 200 characters'),
  body('category').isMongoId().withMessage('Valid category is required'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, description, category, type, date, tags, location, recurring } = req.body;

    // Verify category exists and belongs to user
    const categoryDoc = await Category.findOne({ _id: category, user: req.user._id });
    if (!categoryDoc) {
      return res.status(400).json({ message: 'Category not found' });
    }

    const expense = new Expense({
      amount,
      description,
      category,
      type,
      date: date || new Date(),
      tags,
      location,
      recurring,
      user: req.user._id
    });

    await expense.save();
    await expense.populate('category', 'name icon color type');

    // Update budget if it's an expense
    if (type === 'expense') {
      const budgets = await Budget.find({
        user: req.user._id,
        category: category,
        isActive: true,
        startDate: { $lte: expense.date },
        endDate: { $gte: expense.date }
      });

      for (const budget of budgets) {
        await budget.updateSpent();
      }
    }

    res.status(201).json({
      message: 'Expense created successfully',
      expense
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update an expense
// @access  Private
router.put('/:id', auth, [
  body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('description').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Description must be less than 200 characters'),
  body('category').optional().isMongoId().withMessage('Invalid category ID'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const oldCategory = expense.category;
    const oldType = expense.type;
    const oldDate = expense.date;

    // Update expense
    Object.assign(expense, req.body);
    await expense.save();
    await expense.populate('category', 'name icon color type');

    // Update budgets for old and new categories
    if (oldType === 'expense' || expense.type === 'expense') {
      const categoriesToUpdate = [...new Set([oldCategory.toString(), expense.category._id.toString()])];
      
      for (const categoryId of categoriesToUpdate) {
        const budgets = await Budget.find({
          user: req.user._id,
          category: categoryId,
          isActive: true
        });

        for (const budget of budgets) {
          await budget.updateSpent();
        }
      }
    }

    res.json({
      message: 'Expense updated successfully',
      expense
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const categoryId = expense.category;
    const type = expense.type;

    await Expense.findByIdAndDelete(req.params.id);

    // Update budget if it was an expense
    if (type === 'expense') {
      const budgets = await Budget.find({
        user: req.user._id,
        category: categoryId,
        isActive: true
      });

      for (const budget of budgets) {
        await budget.updateSpent();
      }
    }

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
