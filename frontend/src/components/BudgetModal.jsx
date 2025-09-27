import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Target, DollarSign, Calendar, Tag } from 'lucide-react';
import { budgetsAPI, categoriesAPI } from '../utils/api';
import toast from 'react-hot-toast';

export const BudgetModal = ({ isOpen, onClose, budget = null, onSuccess }) => {
  const [categories, setCategories] = useState([]);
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
      name: '',
      amount: '',
      category: '',
      period: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      alerts: {
        enabled: true,
        threshold: 80,
        emailAlert: true
      }
    }
  });

  const period = watch('period');
  const startDate = watch('startDate');

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      if (budget) {
        // Editing existing budget
        setValue('name', budget.name);
        setValue('amount', budget.amount);
        setValue('category', budget.category._id || budget.category);
        setValue('period', budget.period);
        setValue('startDate', budget.startDate ? budget.startDate.split('T')[0] : new Date().toISOString().split('T')[0]);
        setValue('endDate', budget.endDate ? budget.endDate.split('T')[0] : '');
        setValue('alerts.enabled', budget.alerts?.enabled ?? true);
        setValue('alerts.threshold', budget.alerts?.threshold ?? 80);
        setValue('alerts.emailAlert', budget.alerts?.emailAlert ?? true);
      } else {
        // Creating new budget
        reset();
        // Set default end date based on period
        updateEndDate(new Date().toISOString().split('T')[0], 'monthly');
      }
    }
  }, [isOpen, budget, setValue, reset]);

  useEffect(() => {
    if (startDate && period) {
      updateEndDate(startDate, period);
    }
  }, [startDate, period]);

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const updateEndDate = (start, periodType) => {
    const startDate = new Date(start);
    let endDate = new Date(startDate);

    switch (periodType) {
      case 'weekly':
        endDate.setDate(startDate.getDate() + 7);
        break;
      case 'monthly':
        endDate.setMonth(startDate.getMonth() + 1);
        break;
      case 'yearly':
        endDate.setFullYear(startDate.getFullYear() + 1);
        break;
    }

    setValue('endDate', endDate.toISOString().split('T')[0]);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const budgetData = {
        ...data,
        amount: parseFloat(data.amount),
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString()
      };

      if (budget) {
        // Update existing budget
        await budgetsAPI.updateBudget(budget._id, budgetData);
        toast.success('Budget updated successfully!');
      } else {
        // Create new budget
        await budgetsAPI.createBudget(budgetData);
        toast.success('Budget created successfully!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Budget submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to save budget');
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
              {budget ? 'Edit Budget' : 'Create New Budget'}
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
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Budget Name *
              </label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('name', { 
                    required: 'Budget name is required',
                    maxLength: { value: 50, message: 'Name must be less than 50 characters' }
                  })}
                  type="text"
                  className="input pl-10"
                  placeholder="Enter budget name"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Budget Amount *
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
                      {category.icon} {category.name} ({category.type})
                    </option>
                  ))}
                </select>
              </div>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            {/* Period */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Period *
              </label>
              <select
                {...register('period', { required: 'Period is required' })}
                className="input"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('startDate', { required: 'Start date is required' })}
                  type="date"
                  className="input pl-10"
                />
              </div>
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('endDate', { required: 'End date is required' })}
                  type="date"
                  className="input pl-10"
                />
              </div>
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
              )}
            </div>

            {/* Alerts */}
            <div className="border-t pt-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Alert Settings</h3>
              
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    {...register('alerts.enabled')}
                    type="checkbox"
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Enable budget alerts</span>
                </label>

                {watch('alerts.enabled') && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Alert Threshold (%)
                      </label>
                      <input
                        {...register('alerts.threshold', {
                          min: 0,
                          max: 100,
                          valueAsNumber: true
                        })}
                        type="number"
                        min="0"
                        max="100"
                        className="input"
                        placeholder="80"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Get notified when you reach this percentage of your budget
                      </p>
                    </div>

                    <label className="flex items-center">
                      <input
                        {...register('alerts.emailAlert')}
                        type="checkbox"
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Send email alerts</span>
                    </label>
                  </>
                )}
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
                    {budget ? 'Updating...' : 'Creating...'}
                  </div>
                ) : (
                  budget ? 'Update Budget' : 'Create Budget'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
