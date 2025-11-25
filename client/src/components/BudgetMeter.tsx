import React from 'react';

interface BudgetMeterProps {
  monthlyBudget?: number;
  currentSpending?: number;
  percentageUsed?: number;
}

const BudgetMeter: React.FC<BudgetMeterProps> = ({
  monthlyBudget = 0,
  currentSpending = 0,
  percentageUsed = 0,
}) => {
  // Ensure all values are valid numbers
  const safeMonthlyBudget = typeof monthlyBudget === 'number' && !isNaN(monthlyBudget) ? monthlyBudget : 0;
  const safeCurrentSpending = typeof currentSpending === 'number' && !isNaN(currentSpending) ? currentSpending : 0;
  const safePercentageUsed = typeof percentageUsed === 'number' && !isNaN(percentageUsed) ? percentageUsed : 0;
  
  // Determine status color based on percentage
  const getStatusColor = () => {
    const percentage = safePercentageUsed;
    if (percentage >= 100) {
      return {
        bg: 'bg-red-500',
        text: 'text-red-700',
        border: 'border-red-200',
        bgLight: 'bg-red-50',
        status: 'Over Budget',
      };
    } else if (percentage >= 80) {
      return {
        bg: 'bg-yellow-500',
        text: 'text-yellow-700',
        border: 'border-yellow-200',
        bgLight: 'bg-yellow-50',
        status: 'Warning',
      };
    } else {
      return {
        bg: 'bg-green-500',
        text: 'text-green-700',
        border: 'border-green-200',
        bgLight: 'bg-green-50',
        status: 'On Track',
      };
    }
  };

  const statusColor = getStatusColor();
  const displayPercentage = Math.min(safePercentageUsed, 100);
  const remaining = safeMonthlyBudget - safeCurrentSpending;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 card-hover">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Budget Overview</h2>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor.bgLight} ${statusColor.text} border ${statusColor.border} transition-all`}
          role="status"
          aria-label={`Budget status: ${statusColor.status}`}
        >
          {statusColor.status}
        </span>
      </div>

      {/* Budget Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span className="font-medium">{safePercentageUsed.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
          <div
            className={`h-full ${statusColor.bg} transition-all duration-500 ease-out`}
            style={{ width: `${displayPercentage}%` }}
            role="progressbar"
            aria-valuenow={safePercentageUsed}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Budget usage percentage"
          />
        </div>
      </div>

      {/* Budget Details */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Monthly Budget:</span>
          <span className="text-lg font-semibold text-gray-900">
            ${safeMonthlyBudget.toFixed(2)}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Current Spending:</span>
          <span className="text-lg font-semibold text-gray-900">
            ${safeCurrentSpending.toFixed(2)}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">
              {remaining >= 0 ? 'Remaining:' : 'Over Budget:'}
            </span>
            <span
              className={`text-lg font-bold ${
                remaining >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              ${Math.abs(remaining).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {safePercentageUsed >= 100 && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md fade-in" role="alert">
          <p className="text-sm text-red-700 font-medium">
            ⚠️ You have exceeded your monthly budget by ${Math.abs(remaining).toFixed(2)}
          </p>
        </div>
      )}

      {safePercentageUsed >= 80 && safePercentageUsed < 100 && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md fade-in" role="alert">
          <p className="text-sm text-yellow-700 font-medium">
            ⚠️ You've used {safePercentageUsed.toFixed(1)}% of your budget. Consider reducing spending.
          </p>
        </div>
      )}

      {safePercentageUsed < 80 && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md fade-in" role="status">
          <p className="text-sm text-green-700 font-medium">
            ✓ You're on track! Keep up the good work.
          </p>
        </div>
      )}
    </div>
  );
};

export default BudgetMeter;
