import { Plus, Target, TrendingUp, Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';

const actions = [
  {
    name: 'Add Expense',
    description: 'Record a new expense',
    href: '/expenses',
    icon: Plus,
    color: 'bg-red-100 text-red-600',
  },
  {
    name: 'Create Budget',
    description: 'Set up a new budget',
    href: '/budgets',
    icon: Target,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    name: 'View Predictions',
    description: 'Check spending forecasts',
    href: '/predictions',
    icon: TrendingUp,
    color: 'bg-green-100 text-green-600',
  },
  {
    name: 'Manage Categories',
    description: 'Organize your categories',
    href: '/categories',
    icon: Receipt,
    color: 'bg-purple-100 text-purple-600',
  },
];

export const QuickActions = () => {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
      </div>
      <div className="card-content">
        <div className="space-y-3">
          {actions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors"
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                <action.icon className="h-5 w-5" />
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-900">{action.name}</p>
                <p className="text-xs text-gray-500">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
