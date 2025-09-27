import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Calendar, DollarSign, Tag, FileText } from 'lucide-react';
import { expensesAPI, categoriesAPI } from '../utils/api';
import toast from 'react-hot-toast';

export const ExpenseModal = ({ isOpen, onClose, expense = null, onSuccess }) => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch
  } = useForm({
    defaultValues: {
      amount: '',
      description: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      type: 'expense'
    }
  });

  const expenseType = watch('type');

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      if (expense) {
        // Editing existing expense
        setValue('amount', expense.amount);
        setValue('description', expense.description);
        setValue('category', expense.category);
        setValue('date', expense.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0]);
        setValue('type', expense.type || 'expense');
      } else {
        // Creating new expense
        reset();
      }
    }
  }, [isOpen, expense, setValue, reset]);

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const expenseData = {
        ...data,
        amount: parseFloat(data.amount),
        date: new Date(data.date).toISOString()
      };

      console.log('Submitting expense data:', expenseData);

      if (expense) {
        // Update existing expense
        console.log('Updating expense:', expense._id);
        const response = await expensesAPI.updateExpense(expense._id, expenseData);
        console.log('Update response:', response);
        toast.success('Expense updated successfully!');
      } else {
        // Create new expense
        console.log('Creating new expense');
        const response = await expensesAPI.createExpense(expenseData);
        console.log('Create response:', response);
        toast.success('Expense added successfully!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Expense submission error:', error);
      console.error('Error response:', error.response);
      toast.error(error.response?.data?.message || 'Failed to save expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {expense ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('amount', {
                    required: 'Amount is required',
                    min: { value: 0.01, message: 'Amount must be greater than 0' }
                  })}
                  type="number"
                  step="0.01"
                  min="0"
                  className="input pl-10"
                  placeholder="0.00"
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  {...register('description', { required: 'Description is required' })}
                  type="text"
                  className="input pl-10"
                  placeholder="What was this expense for?"
                />
              </div>
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  {...register('category', { required: 'Category is required' })}
                  className="input pl-10"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('date', { required: 'Date is required' })}
                  type="date"
                  className="input pl-10"
                />
              </div>
              {errors.date && (
                <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
              )}
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    {...register('type')}
                    type="radio"
                    value="expense"
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Expense</span>
                </label>
                <label className="flex items-center">
                  <input
                    {...register('type')}
                    type="radio"
                    value="income"
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Income</span>
                </label>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="loading-spinner mr-2"></div>
                    {expense ? 'Updating...' : 'Adding...'}
                  </div>
                ) : (
                  expense ? 'Update Expense' : 'Add Expense'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
