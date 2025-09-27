import { useState, useEffect } from 'react';
import { Plus, Target, Edit, Trash2, Search, Calendar, DollarSign, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { budgetsAPI } from '../utils/api';
import { BudgetModal } from '../components/BudgetModal';
import { Progress } from '../components/Progress';
import toast from 'react-hot-toast';

export const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      setIsLoading(true);
      const response = await budgetsAPI.getBudgets();
      setBudgets(response.data || []);
    } catch (error) {
      console.error('Failed to load budgets:', error);
      toast.error('Failed to load budgets');
      setBudgets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddBudget = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleEditBudget = (budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleDeleteBudget = async (budgetId) => {
    if (window.confirm('Are you sure you want to delete this budget? This action cannot be undone.')) {
      try {
        await budgetsAPI.deleteBudget(budgetId);
        toast.success('Budget deleted successfully!');
        loadBudgets();
      } catch (error) {
        console.error('Failed to delete budget:', error);
        toast.error('Failed to delete budget');
      }
    }
  };

  const handleModalSuccess = () => {
    loadBudgets();
  };

  const filteredBudgets = budgets.filter(budget => {
    const matchesSearch = budget.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         budget.category?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || budget.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'exceeded': return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'good': return <CheckCircle className="h-5 w-5 text-green-600" />;
      default: return <Target className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'exceeded': return 'text-red-600 bg-red-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'good': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-600">Set and track your spending limits</p>
        </div>
        <button 
          onClick={handleAddBudget}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Budget
        </button>
      </div>

      {/* Filters and Search */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search budgets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input"
        >
          <option value="all">All Status</option>
          <option value="good">On Track</option>
          <option value="warning">Warning</option>
          <option value="exceeded">Exceeded</option>
        </select>
      </div>

      {/* Budgets List */}
      <div className="card">
        <div className="card-content">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="loading-spinner mx-auto mb-4"></div>
              <p className="text-gray-600">Loading budgets...</p>
            </div>
          ) : filteredBudgets.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {budgets.length === 0 ? 'No budgets yet' : 'No matching budgets'}
              </h3>
              <p className="text-gray-500 mb-4">
                {budgets.length === 0 
                  ? 'Create your first budget to start tracking your spending'
                  : 'Try adjusting your search or filters'
                }
              </p>
              {budgets.length === 0 && (
                <button 
                  onClick={handleAddBudget}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Budget
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBudgets.map((budget) => (
                <div key={budget._id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Target className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{budget.name}</h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <span className="flex items-center">
                            <span className="text-lg mr-1">{budget.category?.icon}</span>
                            {budget.category?.name}
                          </span>
                          <span>•</span>
                          <span className="capitalize">{budget.period}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(budget.status)}`}>
                        <div className="flex items-center">
                          {getStatusIcon(budget.status)}
                          <span className="ml-1 capitalize">{budget.status}</span>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEditBudget(budget)}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBudget(budget._id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Budget Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">Budget Amount</span>
                        <DollarSign className="h-4 w-4 text-gray-400" />
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(budget.amount)}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">Spent</span>
                        <DollarSign className="h-4 w-4 text-gray-400" />
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(budget.spent)}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">Remaining</span>
                        <DollarSign className="h-4 w-4 text-gray-400" />
                      </div>
                      <p className={`text-2xl font-bold ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(budget.remaining)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span>{budget.spentPercentage.toFixed(1)}%</span>
                    </div>
                    <Progress 
                      value={budget.spentPercentage} 
                      color={getProgressColor(budget.spentPercentage)}
                      className="h-3"
                    />
                  </div>

                  {/* Date Range */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{formatDate(budget.startDate)} - {formatDate(budget.endDate)}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      {budget.alerts?.enabled && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Alerts at {budget.alerts.threshold}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Budget Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        budget={editingBudget}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
};
