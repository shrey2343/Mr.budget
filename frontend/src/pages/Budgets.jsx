import { useState } from 'react';
import { Plus, Target } from 'lucide-react';

export const Budgets = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-600">Set and track your spending limits</p>
        </div>
        <button className="btn btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Create Budget
        </button>
      </div>

      {/* Content */}
      <div className="card">
        <div className="card-content">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No budgets yet</h3>
            <p className="text-gray-500 mb-4">Create your first budget to start tracking your spending</p>
            <button className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Budget
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
