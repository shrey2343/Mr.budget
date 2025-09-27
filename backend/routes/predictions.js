import express from 'express';
import { query, validationResult } from 'express-validator';
import Expense from '../models/Expense.js';
import Category from '../models/Category.js';
import auth from '../middleware/auth.js';
import moment from 'moment';

const router = express.Router();

// Simple linear regression for trend analysis
const linearRegression = (data) => {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: 0, r2: 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  
  data.forEach((point, index) => {
    const x = index;
    const y = point.amount;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Calculate R-squared
  const yMean = sumY / n;
  let ssRes = 0, ssTot = 0;
  
  data.forEach((point, index) => {
    const y = point.amount;
    const yPred = slope * index + intercept;
    ssRes += Math.pow(y - yPred, 2);
    ssTot += Math.pow(y - yMean, 2);
  });

  const r2 = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);

  return { slope, intercept, r2 };
};

// Moving average calculation
const movingAverage = (data, window = 3) => {
  if (data.length < window) return data.map(d => d.amount);
  
  const result = [];
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      result.push(data[i].amount);
    } else {
      const sum = data.slice(i - window + 1, i + 1).reduce((acc, d) => acc + d.amount, 0);
      result.push(sum / window);
    }
  }
  return result;
};

// @route   GET /api/predictions/expense-forecast
// @desc    Get expense predictions for next period
// @access  Private
router.get('/expense-forecast', auth, [
  query('period').isIn(['week', 'month', 'quarter', 'year']).withMessage('Invalid period'),
  query('months').optional().isInt({ min: 1, max: 12 }).withMessage('Months must be between 1 and 12')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const period = req.query.period;
    const months = parseInt(req.query.months) || 6;
    
    // Get historical data for the specified period
    const endDate = moment().subtract(1, 'day');
    const startDate = moment().subtract(months, 'months');

    const expenses = await Expense.find({
      user: req.user._id,
      type: 'expense',
      date: { $gte: startDate.toDate(), $lte: endDate.toDate() }
    }).populate('category', 'name icon color').sort({ date: 1 });

    if (expenses.length < 3) {
      return res.json({
        message: 'Insufficient data for predictions',
        predictions: [],
        confidence: 'low'
      });
    }

    // Group expenses by time period
    const groupedExpenses = {};
    expenses.forEach(expense => {
      let key;
      switch (period) {
        case 'week':
          key = moment(expense.date).format('YYYY-[W]WW');
          break;
        case 'month':
          key = moment(expense.date).format('YYYY-MM');
          break;
        case 'quarter':
          key = moment(expense.date).format('YYYY-[Q]Q');
          break;
        case 'year':
          key = moment(expense.date).format('YYYY');
          break;
      }
      
      if (!groupedExpenses[key]) {
        groupedExpenses[key] = { amount: 0, count: 0, categories: {} };
      }
      
      groupedExpenses[key].amount += expense.amount;
      groupedExpenses[key].count += 1;
      
      const catName = expense.category.name;
      if (!groupedExpenses[key].categories[catName]) {
        groupedExpenses[key].categories[catName] = 0;
      }
      groupedExpenses[key].categories[catName] += expense.amount;
    });

    // Convert to array for analysis
    const timeSeriesData = Object.keys(groupedExpenses)
      .sort()
      .map(key => ({
        period: key,
        amount: groupedExpenses[key].amount,
        count: groupedExpenses[key].count,
        categories: groupedExpenses[key].categories
      }));

    // Calculate predictions using multiple methods
    const predictions = [];
    const lastDataPoint = timeSeriesData[timeSeriesData.length - 1];
    
    // Method 1: Linear Regression
    const regression = linearRegression(timeSeriesData);
    const nextPeriodAmount = regression.slope * timeSeriesData.length + regression.intercept;
    
    // Method 2: Moving Average (3-period)
    const movingAvg = movingAverage(timeSeriesData, 3);
    const avgPrediction = movingAvg[movingAvg.length - 1];
    
    // Method 3: Simple Average
    const simpleAvg = timeSeriesData.reduce((sum, d) => sum + d.amount, 0) / timeSeriesData.length;
    
    // Method 4: Weighted Average (recent periods have more weight)
    let weightedSum = 0;
    let weightSum = 0;
    timeSeriesData.forEach((d, index) => {
      const weight = index + 1; // More recent = higher weight
      weightedSum += d.amount * weight;
      weightSum += weight;
    });
    const weightedAvg = weightedSum / weightSum;

    // Combine predictions (weighted average of methods)
    const finalPrediction = (
      nextPeriodAmount * 0.3 +
      avgPrediction * 0.3 +
      simpleAvg * 0.2 +
      weightedAvg * 0.2
    );

    // Calculate confidence based on data consistency
    const variance = timeSeriesData.reduce((sum, d) => {
      return sum + Math.pow(d.amount - simpleAvg, 2);
    }, 0) / timeSeriesData.length;
    
    const coefficientOfVariation = Math.sqrt(variance) / simpleAvg;
    let confidence = 'medium';
    if (coefficientOfVariation < 0.2) confidence = 'high';
    else if (coefficientOfVariation > 0.5) confidence = 'low';

    // Generate predictions for next 3 periods
    for (let i = 1; i <= 3; i++) {
      const futurePeriod = moment().add(i, period === 'week' ? 'weeks' : 
        period === 'month' ? 'months' : 
        period === 'quarter' ? 'quarters' : 'years');
      
      predictions.push({
        period: futurePeriod.format(period === 'week' ? 'YYYY-[W]WW' :
          period === 'month' ? 'YYYY-MM' :
          period === 'quarter' ? 'YYYY-[Q]Q' : 'YYYY'),
        predictedAmount: Math.max(0, finalPrediction * (1 + (i - 1) * 0.05)), // Slight growth assumption
        confidence: confidence,
        methods: {
          linearRegression: nextPeriodAmount * (1 + (i - 1) * 0.05),
          movingAverage: avgPrediction,
          simpleAverage: simpleAvg,
          weightedAverage: weightedAvg * (1 + (i - 1) * 0.05)
        }
      });
    }

    // Category-wise predictions
    const categoryPredictions = {};
    const categories = await Category.find({ user: req.user._id, type: 'expense' });
    
    for (const category of categories) {
      const categoryExpenses = expenses.filter(e => e.category._id.toString() === category._id.toString());
      if (categoryExpenses.length >= 3) {
        const categoryData = categoryExpenses.map(e => ({ amount: e.amount }));
        const catRegression = linearRegression(categoryData);
        const catPrediction = catRegression.slope * categoryData.length + catRegression.intercept;
        
        categoryPredictions[category.name] = {
          predictedAmount: Math.max(0, catPrediction),
          confidence: catRegression.r2 > 0.7 ? 'high' : catRegression.r2 > 0.4 ? 'medium' : 'low',
          trend: catRegression.slope > 0 ? 'increasing' : catRegression.slope < 0 ? 'decreasing' : 'stable'
        };
      }
    }

    res.json({
      period,
      historicalData: timeSeriesData,
      predictions,
      categoryPredictions,
      confidence,
      analysis: {
        totalDataPoints: timeSeriesData.length,
        averageAmount: simpleAvg,
        trend: regression.slope > 0 ? 'increasing' : regression.slope < 0 ? 'decreasing' : 'stable',
        volatility: coefficientOfVariation,
        rSquared: regression.r2
      }
    });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/predictions/budget-alerts
// @desc    Get budget alerts and recommendations
// @access  Private
router.get('/budget-alerts', auth, async (req, res) => {
  try {
    const Budget = (await import('../models/Budget.js')).default;
    const budgets = await Budget.find({ user: req.user._id, isActive: true })
      .populate('category', 'name icon color');

    const alerts = [];
    const recommendations = [];

    for (const budget of budgets) {
      await budget.updateSpent();
      
      const spentPercentage = budget.spentPercentage;
      const daysRemaining = moment(budget.endDate).diff(moment(), 'days');
      const dailyBudget = budget.remaining / Math.max(daysRemaining, 1);

      if (spentPercentage >= 100) {
        alerts.push({
          type: 'exceeded',
          budget: budget.name,
          category: budget.category.name,
          spent: budget.spent,
          budgeted: budget.amount,
          overage: budget.spent - budget.amount,
          severity: 'high'
        });
      } else if (spentPercentage >= budget.alerts.threshold) {
        alerts.push({
          type: 'warning',
          budget: budget.name,
          category: budget.category.name,
          spent: budget.spent,
          budgeted: budget.amount,
          percentage: spentPercentage,
          daysRemaining,
          dailyBudget,
          severity: 'medium'
        });
      }

      // Generate recommendations
      if (spentPercentage > 80 && daysRemaining > 7) {
        recommendations.push({
          type: 'spending_reduction',
          budget: budget.name,
          category: budget.category.name,
          message: `Consider reducing ${budget.category.name} spending to stay within budget`,
          suggestedDailyLimit: dailyBudget * 0.8
        });
      }
    }

    // Overall spending pattern analysis
    const currentMonth = moment().startOf('month');
    const currentExpenses = await Expense.find({
      user: req.user._id,
      type: 'expense',
      date: { $gte: currentMonth.toDate() }
    });

    const totalSpent = currentExpenses.reduce((sum, e) => sum + e.amount, 0);
    const daysInMonth = moment().daysInMonth();
    const daysPassed = moment().date();
    const projectedMonthlySpending = (totalSpent / daysPassed) * daysInMonth;

    if (projectedMonthlySpending > req.user.monthlyIncome * 0.8) {
      recommendations.push({
        type: 'overall_spending',
        message: 'Your projected monthly spending is high. Consider reviewing your expenses.',
        projectedSpending: projectedMonthlySpending,
        monthlyIncome: req.user.monthlyIncome
      });
    }

    res.json({
      alerts,
      recommendations,
      summary: {
        totalBudgets: budgets.length,
        exceededBudgets: alerts.filter(a => a.type === 'exceeded').length,
        warningBudgets: alerts.filter(a => a.type === 'warning').length
      }
    });
  } catch (error) {
    console.error('Budget alerts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/predictions/overspend-forecast
// @desc    Get prediction if user will overspend budget by 20th of month
// @access  Private
router.get('/overspend-forecast', auth, async (req, res) => {
  try {
    const Budget = (await import('../models/Budget.js')).default;
    
    // Get current month's data
    const currentMonth = moment().startOf('month');
    const currentDate = moment();
    const dayOfMonth = currentDate.date();
    
    // Get all active budgets for current month
    const budgets = await Budget.find({ 
      user: req.user._id, 
      isActive: true,
      startDate: { $lte: currentMonth.toDate() },
      endDate: { $gte: currentMonth.toDate() }
    }).populate('category', 'name icon color');

    if (budgets.length === 0) {
      return res.json({
        message: 'No active budgets found for current month',
        willOverspend: false,
        riskLevel: 'low',
        predictions: []
      });
    }

    // Get current month expenses
    const currentExpenses = await Expense.find({
      user: req.user._id,
      type: 'expense',
      date: { $gte: currentMonth.toDate(), $lte: currentDate.toDate() }
    }).populate('category', 'name');

    // Calculate current spending by category
    const spendingByCategory = {};
    currentExpenses.forEach(expense => {
      const categoryId = expense.category._id.toString();
      if (!spendingByCategory[categoryId]) {
        spendingByCategory[categoryId] = 0;
      }
      spendingByCategory[categoryId] += expense.amount;
    });

    const predictions = [];
    let totalRiskScore = 0;
    let highRiskBudgets = 0;

    for (const budget of budgets) {
      await budget.updateSpent();
      
      const categoryId = budget.category._id.toString();
      const currentSpent = spendingByCategory[categoryId] || 0;
      const budgetAmount = budget.amount;
      const daysInMonth = currentMonth.daysInMonth();
      const daysRemaining = daysInMonth - dayOfMonth + 1;
      const daysPassed = dayOfMonth;
      
      // Calculate daily spending rate
      const dailySpendingRate = currentSpent / daysPassed;
      
      // Project spending to 20th of month
      const daysTo20th = Math.max(0, 20 - dayOfMonth);
      const projectedSpendingTo20th = currentSpent + (dailySpendingRate * daysTo20th);
      
      // Calculate risk factors
      const currentPercentage = (currentSpent / budgetAmount) * 100;
      const projectedPercentage = (projectedSpendingTo20th / budgetAmount) * 100;
      const dailyBudget = budgetAmount / daysInMonth;
      const dailyBudgetTo20th = (budgetAmount * 20) / daysInMonth;
      
      // Risk assessment
      let riskLevel = 'low';
      let riskScore = 0;
      
      if (projectedSpendingTo20th > dailyBudgetTo20th) {
        riskLevel = 'high';
        riskScore = 3;
        highRiskBudgets++;
      } else if (projectedSpendingTo20th > dailyBudgetTo20th * 0.8) {
        riskLevel = 'medium';
        riskScore = 2;
      } else if (currentPercentage > 50 && dayOfMonth < 15) {
        riskLevel = 'medium';
        riskScore = 1;
      }
      
      // Additional risk factors
      if (dailySpendingRate > dailyBudget * 1.5) {
        riskScore += 1;
        if (riskLevel === 'low') riskLevel = 'medium';
      }
      
      if (currentPercentage > 80 && dayOfMonth < 20) {
        riskScore += 2;
        riskLevel = 'high';
        highRiskBudgets++;
      }

      totalRiskScore += riskScore;

      const overage = Math.max(0, projectedSpendingTo20th - dailyBudgetTo20th);
      const willOverspend = projectedSpendingTo20th > dailyBudgetTo20th;

      predictions.push({
        budgetId: budget._id,
        budgetName: budget.name,
        category: budget.category.name,
        categoryIcon: budget.category.icon,
        categoryColor: budget.category.color,
        budgetAmount,
        currentSpent,
        projectedSpendingTo20th,
        dailyBudgetTo20th,
        currentPercentage: Math.round(currentPercentage * 10) / 10,
        projectedPercentage: Math.round(projectedPercentage * 10) / 10,
        overage: Math.round(overage * 100) / 100,
        willOverspend,
        riskLevel,
        riskScore,
        dailySpendingRate: Math.round(dailySpendingRate * 100) / 100,
        daysTo20th,
        recommendations: generateRecommendations(budget, currentSpent, projectedSpendingTo20th, dailyBudgetTo20th, daysTo20th)
      });
    }

    // Overall risk assessment
    const averageRiskScore = totalRiskScore / budgets.length;
    let overallRiskLevel = 'low';
    let willOverspendOverall = false;

    if (highRiskBudgets > 0 || averageRiskScore >= 2.5) {
      overallRiskLevel = 'high';
      willOverspendOverall = true;
    } else if (averageRiskScore >= 1.5 || highRiskBudgets > 0) {
      overallRiskLevel = 'medium';
    }

    // Calculate total projected overspend
    const totalProjectedOverspend = predictions.reduce((sum, pred) => sum + pred.overage, 0);

    res.json({
      currentDate: currentDate.format('YYYY-MM-DD'),
      dayOfMonth,
      daysInMonth: currentMonth.daysInMonth(),
      daysTo20th: Math.max(0, 20 - dayOfMonth),
      willOverspend: willOverspendOverall,
      riskLevel: overallRiskLevel,
      totalProjectedOverspend: Math.round(totalProjectedOverspend * 100) / 100,
      highRiskBudgets,
      totalBudgets: budgets.length,
      predictions: predictions.sort((a, b) => b.riskScore - a.riskScore),
      summary: {
        totalBudgetAmount: budgets.reduce((sum, b) => sum + b.amount, 0),
        totalCurrentSpent: Object.values(spendingByCategory).reduce((sum, amount) => sum + amount, 0),
        totalProjectedTo20th: predictions.reduce((sum, pred) => sum + pred.projectedSpendingTo20th, 0),
        averageRiskScore: Math.round(averageRiskScore * 100) / 100
      }
    });
  } catch (error) {
    console.error('Overspend forecast error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to generate recommendations
function generateRecommendations(budget, currentSpent, projectedSpending, dailyBudgetTo20th, daysTo20th) {
  const recommendations = [];
  const overage = projectedSpending - dailyBudgetTo20th;
  
  if (overage > 0) {
    const dailyReduction = overage / daysTo20th;
    recommendations.push({
      type: 'reduce_daily_spending',
      message: `Reduce daily ${budget.category.name} spending by $${dailyReduction.toFixed(2)} to stay on track`,
      dailyReduction: Math.round(dailyReduction * 100) / 100
    });
  }
  
  if (projectedSpending > dailyBudgetTo20th * 1.2) {
    recommendations.push({
      type: 'significant_reduction',
      message: `Consider a significant reduction in ${budget.category.name} spending or review budget allocation`,
      severity: 'high'
    });
  }
  
  if (daysTo20th > 0 && overage > 0) {
    const maxDailySpend = (dailyBudgetTo20th - currentSpent) / daysTo20th;
    recommendations.push({
      type: 'daily_limit',
      message: `Limit daily ${budget.category.name} spending to $${maxDailySpend.toFixed(2)} for remaining days`,
      maxDailySpend: Math.round(maxDailySpend * 100) / 100
    });
  }
  
  return recommendations;
}

// @route   GET /api/predictions/insights
// @desc    Get spending insights and patterns
// @access  Private
router.get('/insights', auth, [
  query('period').optional().isIn(['month', 'quarter', 'year']).withMessage('Invalid period')
], async (req, res) => {
  try {
    const period = req.query.period || 'month';
    const months = period === 'month' ? 3 : period === 'quarter' ? 9 : 12;
    
    const endDate = moment();
    const startDate = moment().subtract(months, 'months');

    const expenses = await Expense.find({
      user: req.user._id,
      type: 'expense',
      date: { $gte: startDate.toDate(), $lte: endDate.toDate() }
    }).populate('category', 'name icon color');

    if (expenses.length === 0) {
      return res.json({ message: 'No expense data available for insights' });
    }

    // Spending patterns by day of week
    const dayOfWeekSpending = {};
    expenses.forEach(expense => {
      const day = moment(expense.date).format('dddd');
      if (!dayOfWeekSpending[day]) dayOfWeekSpending[day] = 0;
      dayOfWeekSpending[day] += expense.amount;
    });

    // Spending patterns by time of month
    const monthlySpending = {};
    expenses.forEach(expense => {
      const dayOfMonth = moment(expense.date).date();
      const week = Math.ceil(dayOfMonth / 7);
      if (!monthlySpending[week]) monthlySpending[week] = 0;
      monthlySpending[week] += expense.amount;
    });

    // Top spending categories
    const categorySpending = {};
    expenses.forEach(expense => {
      const catName = expense.category.name;
      if (!categorySpending[catName]) {
        categorySpending[catName] = { amount: 0, count: 0, icon: expense.category.icon, color: expense.category.color };
      }
      categorySpending[catName].amount += expense.amount;
      categorySpending[catName].count += 1;
    });

    const topCategories = Object.entries(categorySpending)
      .map(([name, data]) => ({ name, ...data, average: data.amount / data.count }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Spending trends
    const monthlyTrends = {};
    expenses.forEach(expense => {
      const month = moment(expense.date).format('YYYY-MM');
      if (!monthlyTrends[month]) monthlyTrends[month] = 0;
      monthlyTrends[month] += expense.amount;
    });

    const trendData = Object.entries(monthlyTrends)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount }));

    const trend = linearRegression(trendData);

    // Generate insights
    const insights = [];

    // Day of week insight
    const highestSpendingDay = Object.entries(dayOfWeekSpending)
      .sort(([,a], [,b]) => b - a)[0];
    if (highestSpendingDay) {
      insights.push({
        type: 'day_pattern',
        message: `You spend most on ${highestSpendingDay[0]}s (${req.user.currency} ${highestSpendingDay[1].toFixed(2)})`,
        data: dayOfWeekSpending
      });
    }

    // Category insight
    if (topCategories.length > 0) {
      const topCategory = topCategories[0];
      const totalSpending = topCategories.reduce((sum, cat) => sum + cat.amount, 0);
      const percentage = (topCategory.amount / totalSpending) * 100;
      
      insights.push({
        type: 'category_dominance',
        message: `${topCategory.name} accounts for ${percentage.toFixed(1)}% of your spending`,
        data: { category: topCategory.name, percentage, amount: topCategory.amount }
      });
    }

    // Trend insight
    if (trend.slope > 0) {
      insights.push({
        type: 'spending_trend',
        message: 'Your spending has been increasing over time',
        data: { trend: 'increasing', slope: trend.slope, r2: trend.r2 }
      });
    } else if (trend.slope < 0) {
      insights.push({
        type: 'spending_trend',
        message: 'Your spending has been decreasing over time',
        data: { trend: 'decreasing', slope: trend.slope, r2: trend.r2 }
      });
    }

    res.json({
      period,
      insights,
      patterns: {
        dayOfWeek: dayOfWeekSpending,
        monthly: monthlySpending,
        topCategories,
        trends: trendData
      },
      summary: {
        totalExpenses: expenses.length,
        totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
        averageExpense: expenses.reduce((sum, e) => sum + e.amount, 0) / expenses.length,
        uniqueCategories: Object.keys(categorySpending).length
      }
    });
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
