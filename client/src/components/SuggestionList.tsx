import React from 'react';

export interface Suggestion {
  category: string;
  current_spending: number;
  suggested_reduction: number;
  percentage: number;
  message: string;
}

interface SuggestionListProps {
  suggestions: Suggestion[];
  message?: string;
}

const SuggestionList: React.FC<SuggestionListProps> = ({ suggestions, message }) => {
  const getCategoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      Food: '🍔',
      Travel: '✈️',
      Shopping: '🛍️',
      Entertainment: '🎬',
      Bills: '📄',
      Healthcare: '🏥',
      Education: '📚',
      Other: '📦',
    };
    return icons[category] || '💰';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Budget Recommendations
        </h3>
        <span className="text-2xl">💡</span>
      </div>

      {message || suggestions.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-gray-600">
            {message || 'No recommendations available at this time'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded"
            >
              <div className="flex items-start">
                <span className="text-2xl mr-3">
                  {getCategoryIcon(suggestion.category)}
                </span>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 mb-1">
                    {suggestion.category}
                  </h4>
                  <p className="text-sm text-gray-700 mb-2">
                    {suggestion.message}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Current: </span>
                      <span className="font-medium text-gray-800">
                        ${suggestion.current_spending.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Reduce by: </span>
                      <span className="font-medium text-red-600">
                        ${suggestion.suggested_reduction.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-red-500 h-2 rounded-full"
                          style={{
                            width: `${Math.min(suggestion.percentage, 100)}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium text-gray-700">
                        {suggestion.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuggestionList;
