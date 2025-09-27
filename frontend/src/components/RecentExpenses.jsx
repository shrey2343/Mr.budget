import { useState, useEffect } from 'react';
import { Plus, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { expensesAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

export const RecentExpenses = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecentExpenses = async () => {
      try {
        const response = await expensesAPI.getExpenses({ limit: 5 });
        setExpenses(response.data.expenses);
      } catch (error) {
        console.error('Error fetching recent expenses:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentExpenses();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: user?.currency || 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM dd, yyyy');
  };

  const getTypeColor = (type) => {
    return type === 'income' ? 'text-green-600' : 'text-red-600';
  };

  const getTypeIcon = (type) => {
    return type === 'income' ? '+' : '-';
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Recent Expenses</h3>
        </div>
        <div className="card-content">
          <div className="flex items-center justify-center h-32">
            <div className="loading-spinner h-6 w-6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Recent Expenses</h3>
          <Link
            to="/expenses"
            className="text-sm text-primary-600 hover:text-primary-500 font-medium"
          >
            View all
          </Link>
        </div>
      </div>
      <div className="card-content">
        {expenses.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-2">No expenses yet</p>
            <p className="text-sm text-gray-400">Start tracking your expenses to see them here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {expenses.map((expense) => (
              <div key={expense._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <span className="text-lg">{expense.category?.icon || '💰'}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{expense.description}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>{expense.category?.name}</span>
                      <span>•</span>
                      <span>{formatDate(expense.date)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${getTypeColor(expense.type)}`}>
                    {getTypeIcon(expense.type)}{formatCurrency(expense.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <Link
            to="/expenses"
            className="btn btn-outline btn-sm w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Link>
        </div>
      </div>
    </div>
  );
};
