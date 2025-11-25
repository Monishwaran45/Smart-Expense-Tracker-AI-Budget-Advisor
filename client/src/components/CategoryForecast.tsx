import React from 'react';

interface CategoryForecastProps {
  forecasts: Record<string, number>;
  topCategories?: string[];
}

const CategoryForecast: React.FC<CategoryForecastProps> = ({
  forecasts,
  topCategories = [],
}) => {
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

  const categories = Object.keys(forecasts);

  if (categories.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Category Forecasts
          </h3>
          <span className="text-2xl">📈</span>
        </div>
        <div className="text-center py-4">
          <p className="text-gray-600">
            No category forecasts available
          </p>
        </div>
      </div>
    );
  }

  // Sort categories by forecast amount (descending)
  const sortedCategories = categories.sort(
    (a, b) => forecasts[b] - forecasts[a]
  );

  const maxForecast = Math.max(...Object.values(forecasts));

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Category Forecasts
        </h3>
        <span className="text-2xl">📈</span>
      </div>

      <div className="space-y-3">
        {sortedCategories.map((category) => {
          const amount = forecasts[category];
          const percentage = maxForecast > 0 ? (amount / maxForecast) * 100 : 0;
          const isTopCategory = topCategories.includes(category);

          return (
            <div key={category} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-lg mr-2">
                    {getCategoryIcon(category)}
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    {category}
                  </span>
                  {isTopCategory && (
                    <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                      Top 3
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold text-gray-900">
                  ${amount.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    isTopCategory ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryForecast;
