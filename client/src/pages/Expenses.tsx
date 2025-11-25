import React from 'react';
import ExpenseList from '../components/ExpenseList';

const Expenses: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <ExpenseList />
        </div>
      </main>
    </div>
  );
};

export default Expenses;
