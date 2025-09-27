import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Budget name is required'],
    trim: true,
    maxlength: [50, 'Budget name cannot exceed 50 characters']
  },
  amount: {
    type: Number,
    required: [true, 'Budget amount is required'],
    min: [0.01, 'Budget amount must be greater than 0']
  },
  spent: {
    type: Number,
    default: 0,
    min: [0, 'Spent amount cannot be negative']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  period: {
    type: String,
    required: true,
    enum: ['weekly', 'monthly', 'yearly'],
    default: 'monthly'
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  alerts: {
    enabled: { type: Boolean, default: true },
    threshold: { type: Number, default: 80, min: 0, max: 100 }, // Percentage
    emailAlert: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

// Index for efficient queries
budgetSchema.index({ user: 1, isActive: 1, startDate: -1 });
budgetSchema.index({ user: 1, category: 1, isActive: 1 });

// Virtual for remaining amount
budgetSchema.virtual('remaining').get(function() {
  return Math.max(0, this.amount - this.spent);
});

// Virtual for spent percentage
budgetSchema.virtual('spentPercentage').get(function() {
  return this.amount > 0 ? (this.spent / this.amount) * 100 : 0;
});

// Virtual for status
budgetSchema.virtual('status').get(function() {
  const percentage = this.spentPercentage;
  if (percentage >= 100) return 'exceeded';
  if (percentage >= this.alerts.threshold) return 'warning';
  return 'good';
});

// Ensure virtual fields are serialized
budgetSchema.set('toJSON', { virtuals: true });

// Method to update spent amount
budgetSchema.methods.updateSpent = async function() {
  const Expense = mongoose.model('Expense');
  const totalSpent = await Expense.aggregate([
    {
      $match: {
        user: this.user,
        category: this.category,
        type: 'expense',
        date: { $gte: this.startDate, $lte: this.endDate }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ]);
  
  this.spent = totalSpent.length > 0 ? totalSpent[0].total : 0;
  return this.save();
};

export default mongoose.model('Budget', budgetSchema);
