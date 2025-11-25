import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import aiService, { PredictionData, AdviceData } from '../services/aiService';
import budgetService, { BudgetData } from '../services/budgetService';
import PredictionCard from '../components/PredictionCard';
import SuggestionList from '../components/SuggestionList';
import CategoryForecast from '../components/CategoryForecast';
import AlertBanner, { Alert, AlertType } from '../components/AlertBanner';

const AIAdvisor: React.FC = () => {
  const { user } = useAuth();
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [advice, setAdvice] = useState<AdviceData | null>(null);
  const [budget, setBudget] = useState<BudgetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAIInsights();
  }, []);

  const fetchAIInsights = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      // Fetch budget first
      const budgetData = await budgetService.getCurrentBudget();
      setBudget(budgetData);

      // Fetch prediction
      const predictionData = await aiService.getPrediction();
      setPrediction(predictionData);

      // Fetch advice
      const adviceData = await aiService.getAdvice();
      setAdvice(adviceData);
    } catch (err: any) {
      console.error('Error fetching AI insights:', err);
      setError(
        err.message || 'Unable to load AI insights. Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getAlerts = (): Alert[] => {
    if (!budget || !prediction) return [];

    const alerts: Alert[] = [];

    if (budget.currentSpending > budget.monthlyBudget) {
      const overage = budget.currentSpending - budget.monthlyBudget;
      alerts.push({
        type: AlertType.CRITICAL,
        message: `You have exceeded your budget by $${overage.toFixed(2)}!`,
        overage,
        percentage: budget.percentageUsed,
      });
    }

    if (prediction.predicted_amount > budget.monthlyBudget) {
      const overage = prediction.predicted_amount - budget.monthlyBudget;
      alerts.push({
        type: AlertType.PREDICTED_OVERSPENDING,
        message: `Warning: You are predicted to exceed your budget by $${overage.toFixed(
          2
        )} this month.`,
        overage,
      });
    } else if (budget.percentageUsed >= 80) {
      alerts.push({
        type: AlertType.WARNING,
        message: `Warning: You have used ${budget.percentageUsed.toFixed(
          1
        )}% of your monthly budget.`,
        percentage: budget.percentageUsed,
      });
    }

    return alerts;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 fade-in">
            <h1 className="text-3xl font-bold text-gray-900">AI Budget Advisor</h1>
            <p className="mt-2 text-gray-600">
              Get personalized insights and recommendations based on your spending patterns
            </p>
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="skeleton h-64 rounded-lg"></div>
              <div className="skeleton h-64 rounded-lg"></div>
            </div>
            <div className="skeleton h-96 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 fade-in" role="alert">
            <div className="flex">
              <span className="text-red-400 mr-2">⚠️</span>
              <div>
                <p className="text-red-800 font-medium">Error Loading AI Insights</p>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
            <button
              onClick={fetchAIInsights}
              className="btn mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm shadow-md focus-visible-ring"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const alerts = getAlerts();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 fade-in">
          <h1 className="text-3xl font-bold text-gray-900">AI Budget Advisor</h1>
          <p className="mt-2 text-gray-600">
            Get personalized insights and recommendations based on your spending patterns
          </p>
        </div>

        {alerts.length > 0 && (
          <div className="mb-6 fade-in">
            <AlertBanner alerts={alerts} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 slide-in">
          {prediction && budget && (
            <PredictionCard
              predictedAmount={prediction.predicted_amount}
              confidence={prediction.confidence}
              budget={budget.monthlyBudget}
              message={prediction.message}
            />
          )}

          {advice && advice.suggestions.length > 0 && (
            <div className="lg:col-span-1">
              <SuggestionList 
                suggestions={advice.suggestions}
                message={advice.message}
              />
            </div>
          )}
        </div>

        {advice && advice.category_forecasts && (
          <div className="mb-6 fade-in">
            <CategoryForecast 
              forecasts={advice.category_forecasts}
              topCategories={advice.top_categories}
            />
          </div>
        )}

        {(!prediction || prediction.message) && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 fade-in">
            <div className="flex items-start">
              <span className="text-3xl mr-3">📊</span>
              <div>
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  Need More Data
                </h3>
                <p className="text-blue-800">
                  {prediction?.message ||
                    'Keep tracking your expenses to get AI-powered predictions and recommendations. You need at least 3 months of data for accurate predictions.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-center fade-in">
          <button
            onClick={fetchAIInsights}
            className="btn bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium shadow-md focus-visible-ring"
            aria-label="Refresh AI insights"
          >
            🔄 Refresh Insights
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
