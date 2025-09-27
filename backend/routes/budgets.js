import express from 'express';
import { body, validationResult, query } from 'express-validator';
import Budget from '../models/Budget.js';
import Category from '../models/Category.js';
import auth from '../middleware/auth.js';
import moment from 'moment';

const router = express.Router();

// @route   GET /api/budgets
// @desc    Get all budgets for a user
// @access  Private
router.get('/', auth, [
  query('active').optional().isBoolean().withMessage('Active must be a boolean'),
  query('category').optional().isMongoId().withMessage('Invalid category ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const filter = { user: req.user._id };
    
    if (req.query.active !== undefined) {
      filter.isActive = req.query.active === 'true';
    }
    
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const budgets = await Budget.find(filter)
      .populate('category', 'name icon color type')
      .sort({ startDate: -1 });

    // Update spent amounts for all budgets
    for (const budget of budgets) {
      await budget.updateSpent();
    }

    res.json(budgets);
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/budgets
// @desc    Create a new budget
// @access  Private
router.post('/', auth, [
  body('name').trim().isLength({ min: 1, max: 50 }).withMessage('Budget name is required and must be less than 50 characters'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Budget amount must be greater than 0'),
  body('category').isMongoId().withMessage('Valid category is required'),
  body('period').isIn(['weekly', 'monthly', 'yearly']).withMessage('Period must be weekly, monthly, or yearly'),
  body('startDate').optional().isISO8601().withMessage('Invalid start date format'),
  body('endDate').optional().isISO8601().withMessage('Invalid end date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, amount, category, period, startDate, endDate, alerts } = req.body;

    // Verify category exists and belongs to user
    const categoryDoc = await Category.findOne({ _id: category, user: req.user._id });
    if (!categoryDoc) {
      return res.status(400).json({ message: 'Category not found' });
    }

    // Calculate start and end dates if not provided
    const start = startDate ? moment(startDate) : moment().startOf(period === 'weekly' ? 'week' : 
      period === 'monthly' ? 'month' : 'year');
    
    const end = endDate ? moment(endDate) : moment(start).endOf(period === 'weekly' ? 'week' : 
      period === 'monthly' ? 'month' : 'year');

    // Check for overlapping budgets
    const overlappingBudget = await Budget.findOne({
      user: req.user._id,
      category: category,
      isActive: true,
      $or: [
        { startDate: { $lte: end.toDate() }, endDate: { $gte: start.toDate() } }
      ]
    });

    if (overlappingBudget) {
      return res.status(400).json({ 
        message: 'A budget for this category already exists in the specified time period' 
      });
    }

    const budget = new Budget({
      name,
      amount,
      category,
      period,
      startDate: start.toDate(),
      endDate: end.toDate(),
      alerts: alerts || { enabled: true, threshold: 80, emailAlert: true },
      user: req.user._id
    });

    await budget.save();
    await budget.populate('category', 'name icon color type');

    res.status(201).json({
      message: 'Budget created successfully',
      budget
    });
  } catch (error) {
    console.error('Create budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/budgets/:id
// @desc    Update a budget
// @access  Private
router.put('/:id', auth, [
  body('name').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Budget name must be less than 50 characters'),
  body('amount').optional().isFloat({ min: 0.01 }).withMessage('Budget amount must be greater than 0'),
  body('category').optional().isMongoId().withMessage('Invalid category ID'),
  body('period').optional().isIn(['weekly', 'monthly', 'yearly']).withMessage('Period must be weekly, monthly, or yearly'),
  body('startDate').optional().isISO8601().withMessage('Invalid start date format'),
  body('endDate').optional().isISO8601().withMessage('Invalid end date format'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    // If updating category, verify it exists
    if (req.body.category) {
      const categoryDoc = await Category.findOne({ _id: req.body.category, user: req.user._id });
      if (!categoryDoc) {
        return res.status(400).json({ message: 'Category not found' });
      }
    }

    // Update budget
    Object.assign(budget, req.body);
    await budget.save();
    await budget.populate('category', 'name icon color type');

    // Update spent amount
    await budget.updateSpent();

    res.json({
      message: 'Budget updated successfully',
      budget
    });
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete a budget
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    await Budget.findByIdAndDelete(req.params.id);
    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/budgets/summary
// @desc    Get budget summary and overview
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const currentDate = moment();
    const currentMonth = currentDate.format('YYYY-MM');
    
    // Get active budgets
    const activeBudgets = await Budget.find({ 
      user: req.user._id, 
      isActive: true,
      startDate: { $lte: currentDate.toDate() },
      endDate: { $gte: currentDate.toDate() }
    }).populate('category', 'name icon color type');

    // Update spent amounts
    for (const budget of activeBudgets) {
      await budget.updateSpent();
    }

    // Calculate summary statistics
    const totalBudgeted = activeBudgets.reduce((sum, budget) => sum + budget.amount, 0);
    const totalSpent = activeBudgets.reduce((sum, budget) => sum + budget.spent, 0);
    const totalRemaining = totalBudgeted - totalSpent;

    // Categorize budgets by status
    const budgetsByStatus = {
      good: activeBudgets.filter(b => b.spentPercentage < b.alerts.threshold),
      warning: activeBudgets.filter(b => b.spentPercentage >= b.alerts.threshold && b.spentPercentage < 100),
      exceeded: activeBudgets.filter(b => b.spentPercentage >= 100)
    };

    // Get top spending categories
    const topCategories = activeBudgets
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 5)
      .map(budget => ({
        name: budget.category.name,
        icon: budget.category.icon,
        color: budget.category.color,
        budgeted: budget.amount,
        spent: budget.spent,
        remaining: budget.remaining,
        percentage: budget.spentPercentage
      }));

    // Calculate monthly trends
    const monthlyBudgets = await Budget.find({
      user: req.user._id,
      period: 'monthly',
      startDate: { $gte: moment().subtract(6, 'months').startOf('month').toDate() }
    }).populate('category', 'name');

    const monthlyTrends = {};
    monthlyBudgets.forEach(budget => {
      const month = moment(budget.startDate).format('YYYY-MM');
      if (!monthlyTrends[month]) {
        monthlyTrends[month] = { budgeted: 0, spent: 0 };
      }
      monthlyTrends[month].budgeted += budget.amount;
      monthlyTrends[month].spent += budget.spent;
    });

    res.json({
      summary: {
        totalBudgets: activeBudgets.length,
        totalBudgeted,
        totalSpent,
        totalRemaining,
        overallPercentage: totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0
      },
      statusBreakdown: {
        good: budgetsByStatus.good.length,
        warning: budgetsByStatus.warning.length,
        exceeded: budgetsByStatus.exceeded.length
      },
      topCategories,
      monthlyTrends: Object.entries(monthlyTrends)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, data]) => ({
          month,
          budgeted: data.budgeted,
          spent: data.spent,
          percentage: data.budgeted > 0 ? (data.spent / data.budgeted) * 100 : 0
        })),
      alerts: [
        ...budgetsByStatus.warning.map(b => ({
          type: 'warning',
          budget: b.name,
          category: b.category.name,
          percentage: b.spentPercentage,
          message: `${b.category.name} budget is ${b.spentPercentage.toFixed(1)}% used`
        })),
        ...budgetsByStatus.exceeded.map(b => ({
          type: 'exceeded',
          budget: b.name,
          category: b.category.name,
          overage: b.spent - b.amount,
          message: `${b.category.name} budget exceeded by ${req.user.currency} ${(b.spent - b.amount).toFixed(2)}`
        }))
      ]
    });
  } catch (error) {
    console.error('Budget summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/budgets/:id/refresh
// @desc    Refresh spent amount for a specific budget
// @access  Private
router.post('/:id/refresh', auth, async (req, res) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    await budget.updateSpent();
    await budget.populate('category', 'name icon color type');

    res.json({
      message: 'Budget refreshed successfully',
      budget
    });
  } catch (error) {
    console.error('Refresh budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
