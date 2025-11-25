import React from 'react';

interface PredictionCardProps {
  predictedAmount: number;
  confidence: number;
  budget?: number;
  message?: string;
}

const PredictionCard: React.FC<PredictionCardProps> = ({
  predictedAmount,
  confidence,
  budget,
  message,
}) => {
  const isOverBudget = budget && predictedAmount > budget;
  const percentageOfBudget = budget ? (predictedAmount / budget) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Next Month Prediction
        </h3>
        <span className="text-2xl">🔮</span>
      </div>

      {message ? (
        <div className="text-center py-4">
          <p className="text-gray-600">{message}</p>
        </div>
      ) : (
        <>
          <div className="text-center mb-4">
            <p className="text-3xl font-bold text-gray-900">
              ${predictedAmount.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Predicted spending
            </p>
          </div>

          {budget && (
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">vs Budget</span>
                <span
                  className={
                    isOverBudget ? 'text-red-600 font-medium' : 'text-green-600 font-medium'
                  }
                >
                  {isOverBudget ? '+' : ''}
                  {(predictedAmount - budget).toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    isOverBudget ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{
                    width: `${Math.min(percentageOfBudget, 100)}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1 text-center">
                {percentageOfBudget.toFixed(1)}% of budget
              </p>
            </div>
          )}

          <div className="border-t pt-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Confidence</span>
              <div className="flex items-center">
                <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${confidence * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {(confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PredictionCard;
