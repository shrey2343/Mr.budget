import { useState, useEffect } from 'react';
import { TrendingUp, BarChart3, Lightbulb, AlertTriangle, CheckCircle, XCircle, Target, DollarSign } from 'lucide-react';
import { predictionsAPI } from '../utils/api';
import toast from 'react-hot-toast';

export const Predictions = () => {
  const [overspendData, setOverspendData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOverspendForecast = async () => {
      try {
        setIsLoading(true);
        const response = await predictionsAPI.getOverspendForecast();
        setOverspendData(response.data);
      } catch (error) {
        console.error('Error fetching overspend forecast:', error);
        toast.error('Failed to load overspend forecast');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOverspendForecast();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return <XCircle className="h-5 w-5" />;
      case 'medium': return <AlertTriangle className="h-5 w-5" />;
      case 'low': return <CheckCircle className="h-5 w-5" />;
      default: return <Target className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Predictions & Insights</h1>
          <p className="text-gray-600">AI-powered spending forecasts and financial insights</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner h-8 w-8"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Predictions & Insights</h1>
        <p className="text-gray-600">AI-powered spending forecasts and financial insights</p>
      </div>

      {/* Overspend Forecast - Featured Card */}
      {overspendData && (
        <div className="card border-2 border-orange-200 bg-orange-50">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Target className="h-6 w-6 text-orange-600 mr-3" />
                <h3 className="text-xl font-semibold text-gray-900">Overspend Prediction by 20th</h3>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(overspendData.riskLevel)}`}>
                <div className="flex items-center">
                  {getRiskIcon(overspendData.riskLevel)}
                  <span className="ml-1 capitalize">{overspendData.riskLevel} Risk</span>
                </div>
              </div>
            </div>
          </div>
          <div className="card-content">
            {overspendData.willOverspend ? (
              <div className="space-y-4">
                <div className="bg-red-100 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <XCircle className="h-5 w-5 text-red-600 mr-2" />
                    <h4 className="font-semibold text-red-800">Warning: Projected Overspend</h4>
                  </div>
                  <p className="text-red-700">
                    At your current spending rate, you will overspend by{' '}
                    <span className="font-bold">{formatCurrency(overspendData.totalProjectedOverspend)}</span>{' '}
                    by the 20th of this month.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">Days to 20th</div>
                    <div className="text-2xl font-bold text-gray-900">{overspendData.daysTo20th}</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">High Risk Budgets</div>
                    <div className="text-2xl font-bold text-red-600">{overspendData.highRiskBudgets}</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">Total Budgets</div>
                    <div className="text-2xl font-bold text-gray-900">{overspendData.totalBudgets}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-green-100 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                    <h4 className="font-semibold text-green-800">Good News!</h4>
                  </div>
                  <p className="text-green-700">
                    You're on track to stay within budget by the 20th of this month.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">Days to 20th</div>
                    <div className="text-2xl font-bold text-gray-900">{overspendData.daysTo20th}</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">Risk Level</div>
                    <div className={`text-2xl font-bold capitalize ${overspendData.riskLevel === 'low' ? 'text-green-600' : 'text-yellow-600'}`}>
                      {overspendData.riskLevel}
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">Total Budgets</div>
                    <div className="text-2xl font-bold text-gray-900">{overspendData.totalBudgets}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Budget Breakdown */}
            {overspendData.predictions && overspendData.predictions.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Budget Breakdown</h4>
                <div className="space-y-3">
                  {overspendData.predictions.map((prediction, index) => (
                    <div key={prediction.budgetId} className="bg-white rounded-lg p-4 border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <span className="text-2xl mr-3">{prediction.categoryIcon}</span>
                          <div>
                            <h5 className="font-medium text-gray-900">{prediction.budgetName}</h5>
                            <p className="text-sm text-gray-600">{prediction.category}</p>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium ${getRiskColor(prediction.riskLevel)}`}>
                          {prediction.riskLevel.toUpperCase()}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-gray-600">Budget</div>
                          <div className="font-semibold">{formatCurrency(prediction.budgetAmount)}</div>
                        </div>
                        <div>
                          <div className="text-gray-600">Spent</div>
                          <div className="font-semibold">{formatCurrency(prediction.currentSpent)}</div>
                        </div>
                        <div>
                          <div className="text-gray-600">Projected to 20th</div>
                          <div className={`font-semibold ${prediction.willOverspend ? 'text-red-600' : 'text-gray-900'}`}>
                            {formatCurrency(prediction.projectedSpendingTo20th)}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">Overage</div>
                          <div className={`font-semibold ${prediction.overage > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {prediction.overage > 0 ? `+${formatCurrency(prediction.overage)}` : 'On track'}
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress to 20th</span>
                          <span>{prediction.projectedPercentage.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              prediction.willOverspend ? 'bg-red-500' : 
                              prediction.riskLevel === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(prediction.projectedPercentage, 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Recommendations */}
                      {prediction.recommendations && prediction.recommendations.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <h6 className="text-sm font-medium text-gray-900 mb-2">Recommendations:</h6>
                          <ul className="space-y-1">
                            {prediction.recommendations.map((rec, recIndex) => (
                              <li key={recIndex} className="text-sm text-gray-600 flex items-start">
                                <span className="text-blue-500 mr-2">•</span>
                                {rec.message}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Other Prediction Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Forecast */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Expense Forecast</h3>
            </div>
          </div>
          <div className="card-content">
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-gray-500">Expense predictions will appear here once you have enough data</p>
            </div>
          </div>
        </div>

        {/* Spending Insights */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <Lightbulb className="h-5 w-5 text-yellow-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Spending Insights</h3>
            </div>
          </div>
          <div className="card-content">
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="h-6 w-6 text-yellow-600" />
              </div>
              <p className="text-gray-500">Personalized insights will be generated based on your spending patterns</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
