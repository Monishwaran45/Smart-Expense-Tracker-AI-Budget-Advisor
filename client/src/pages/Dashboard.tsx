import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BudgetForm from '../components/BudgetForm';
import BudgetMeter from '../components/BudgetMeter';
import CategoryPieChart from '../components/CategoryPieChart';
import SpendingLineChart from '../components/SpendingLineChart';
import DateRangeSelector from '../components/DateRangeSelector';
import AIInsightsBox from '../components/AIInsightsBox';
import budgetService, { BudgetData } from '../services/budgetService';
import analyticsService, { DashboardAnalytics } from '../services/analyticsService';

const Dashboard: React.FC = () => {
  const [budgetData, setBudgetData] = useState<BudgetData | null>(null);
  const [analyticsData, setAnalyticsData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [dateRange, setDateRange] = useState<{ startDate: string; endDate: string }>({
    startDate: '',
    endDate: '',
  });

  const fetchBudgetData = async () => {
    try {
      const data = await budgetService.getCurrentBudget();
      setBudgetData(data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        // Budget not set yet
        setBudgetData(null);
      } else {
        console.error('Failed to load budget data:', err);
      }
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      setError('');
      const filters = dateRange.startDate && dateRange.endDate ? dateRange : undefined;
      const data = await analyticsService.getDashboardAnalytics(filters);
      setAnalyticsData(data);
    } catch (err: any) {
      console.error('Failed to load analytics data:', err);
      setError('Failed to load analytics data');
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([fetchBudgetData(), fetchAnalyticsData()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, [dateRange]);

  const handleBudgetSet = () => {
    fetchAllData();
  };

  const handleDateRangeChange = (startDate: string, endDate: string) => {
    setDateRange({ startDate, endDate });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-6 fade-in">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-600">
              Track your expenses and manage your budget
            </p>
          </div>

          {loading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="skeleton h-48 rounded-lg"></div>
                <div className="skeleton h-48 rounded-lg"></div>
              </div>
              <div className="skeleton h-64 rounded-lg"></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="skeleton h-80 rounded-lg"></div>
                <div className="skeleton h-80 rounded-lg"></div>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 fade-in" role="alert">
              <div className="flex">
                <span className="text-red-400 mr-2">⚠️</span>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          ) : null}

          {!loading && (
            <div className="space-y-6">
              {/* Budget Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 slide-in">
                {/* Budget Form */}
                <div>
                  <BudgetForm
                    currentBudget={budgetData?.monthlyBudget}
                    onBudgetSet={handleBudgetSet}
                  />
                </div>

                {/* Budget Meter */}
                {budgetData ? (
                  <div>
                    <BudgetMeter
                      monthlyBudget={budgetData.monthlyBudget}
                      currentSpending={budgetData.currentSpending}
                      percentageUsed={budgetData.percentageUsed}
                    />
                  </div>
                ) : (
                  <div className="bg-white rounded-lg shadow p-6 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-gray-600 mb-4">
                        Set your monthly budget to start tracking your spending progress.
                      </p>
                      <Link
                        to="/expenses"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        Add Expenses
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* AI Insights Section */}
              {budgetData && (
                <div className="fade-in">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    AI Insights & Predictions
                  </h2>
                  <AIInsightsBox />
                </div>
              )}

              {/* Date Range Selector */}
              <div className="fade-in">
                <DateRangeSelector onDateRangeChange={handleDateRangeChange} />
              </div>

              {/* Analytics Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in">
                {/* Category Pie Chart */}
                <CategoryPieChart data={analyticsData?.categoryTotals || []} />

                {/* Spending Line Chart */}
                <SpendingLineChart data={analyticsData?.monthlyTotals || []} />
              </div>

              {/* Summary Stats */}
              {analyticsData && analyticsData.categoryTotals && analyticsData.categoryTotals.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 fade-in card-hover">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Spending Summary
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg transition-smooth hover:shadow-md">
                      <p className="text-sm text-gray-600 mb-1">Total Spending</p>
                      <p className="text-2xl font-bold text-blue-600">
                        ${analyticsData.totalSpending.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg transition-smooth hover:shadow-md">
                      <p className="text-sm text-gray-600 mb-1">Current Month</p>
                      <p className="text-2xl font-bold text-green-600">
                        ${analyticsData.currentMonthSpending.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg transition-smooth hover:shadow-md">
                      <p className="text-sm text-gray-600 mb-1">Categories</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {analyticsData.categoryTotals.length}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
