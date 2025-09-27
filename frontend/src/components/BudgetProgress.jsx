import { Progress } from './Progress';

export const BudgetProgress = ({ budgets }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusText = (percentage) => {
    if (percentage >= 100) return 'Exceeded';
    if (percentage >= 80) return 'Warning';
    return 'On Track';
  };

  const getStatusColor = (percentage) => {
    if (percentage >= 100) return 'text-red-600';
    if (percentage >= 80) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (!budgets || budgets.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No budgets to display</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {budgets.slice(0, 5).map((budget, index) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{budget.icon}</span>
              <span className="text-sm font-medium text-gray-900">{budget.name}</span>
            </div>
            <span className={`text-sm font-medium ${getStatusColor(budget.percentage)}`}>
              {getStatusText(budget.percentage)}
            </span>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>{formatCurrency(budget.spent)} spent</span>
              <span>{formatCurrency(budget.budgeted)} budgeted</span>
            </div>
            
            <Progress 
              value={Math.min(budget.percentage, 100)} 
              className="h-2"
              color={getProgressColor(budget.percentage)}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
