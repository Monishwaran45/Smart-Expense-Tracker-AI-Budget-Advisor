import React, { useEffect, useState } from 'react';
import aiService, { PredictionData, AdviceData } from '../services/aiService';
import budgetService, { BudgetData } from '../services/budgetService';
import PredictionCard from './PredictionCard';
import AlertBanner, { Alert, AlertType } from './AlertBanner';
import SuggestionList from './SuggestionList';
import CategoryForecast from './CategoryForecast';

const AIInsightsBox: React.FC = () => {
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [advice, setAdvice] = useState<AdviceData | null>(null);
  const [budget, setBudget] = useState<BudgetData | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAIInsights();
  }, []);

  const loadAIInsights = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load budget first
      const budgetData = await budgetService.getCurrentBudget();
      setBudget(budgetData);

      // Load prediction
      try {
        const predictionData = await aiService.getPrediction();
        setPrediction(predictionData);

        // Generate alerts based on prediction and budget
        generateAlerts(budgetData, predictionData);
      } catch (predError) {
        console.error('Prediction error:', predError);
        // Continue even if prediction fails
      }

      // Load advice
      try {
        const adviceData = await aiService.getAdvice();
        setAdvice(adviceData);
      } catch (advError) {
        console.error('Advice error:', advError);
        // Continue even if advice fails
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to load AI insights';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const generateAlerts = (
    budgetData: BudgetData,
    predictionData: PredictionData
  ) => {
    const newAlerts: Alert[] = [];
    const { currentSpending, monthlyBudget } = budgetData;
    const predictedAmount = predictionData.predicted_amount;

    // Check for critical alert: current spending exceeds budget
    if (currentSpending > monthlyBudget) {
      const overage = currentSpending - monthlyBudget;
      newAlerts.push({
        type: AlertType.CRITICAL,
        message: `Critical: You have exceeded your budget by $${overage.toFixed(2)}`,
        overage,
        percentage: (currentSpending / monthlyBudget) * 100,
      });
    }
    // Check for warning: current spending >= 80% of budget
    else if (currentSpending >= monthlyBudget * 0.8) {
      const percentage = (currentSpending / monthlyBudget) * 100;
      newAlerts.push({
        type: AlertType.WARNING,
        message: `Warning: You have used ${percentage.toFixed(1)}% of your monthly budget`,
        percentage,
      });
    }

    // Check for predicted overspending alert
    if (predictedAmount > 0 && predictedAmount > monthlyBudget) {
      const overage = predictedAmount - monthlyBudget;
      newAlerts.push({
        type: AlertType.PREDICTED_OVERSPENDING,
        message: `Alert: Your predicted spending ($${predictedAmount.toFixed(2)}) exceeds your budget by $${overage.toFixed(2)}`,
        overage,
        percentage: (predictedAmount / monthlyBudget) * 100,
      });
    }

    // If no alerts, return a success message
    if (newAlerts.length === 0) {
      newAlerts.push({
        type: AlertType.NONE,
        message: 'You are within your budget',
        percentage: (currentSpending / monthlyBudget) * 100,
      });
    }

    setAlerts(newAlerts);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="text-gray-600">Loading AI insights...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <span className="text-4xl mb-4 block">⚠️</span>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadAIInsights}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alerts Section */}
      {alerts.length > 0 && <AlertBanner alerts={alerts} />}

      {/* Prediction and Suggestions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prediction Card */}
        {prediction && (
          <PredictionCard
            predictedAmount={prediction.predicted_amount}
            confidence={prediction.confidence}
            budget={budget?.monthlyBudget}
            message={prediction.message}
          />
        )}

        {/* Suggestions List */}
        {advice && (
          <SuggestionList
            suggestions={advice.suggestions}
            message={advice.message}
          />
        )}
      </div>

      {/* Category Forecasts */}
      {advice && advice.category_forecasts && (
        <CategoryForecast
          forecasts={advice.category_forecasts}
          topCategories={advice.top_categories}
        />
      )}
    </div>
  );
};

export default AIInsightsBox;
