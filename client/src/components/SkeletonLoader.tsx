import React from 'react';

interface SkeletonLoaderProps {
  type?: 'text' | 'card' | 'chart' | 'table';
  rows?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type = 'text',
  rows = 3,
}) => {
  if (type === 'text') {
    return (
      <div className="space-y-3" role="status" aria-label="Loading content">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="skeleton h-4 w-full"></div>
        ))}
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className="bg-white rounded-lg shadow p-6 space-y-4" role="status" aria-label="Loading card">
        <div className="skeleton h-6 w-3/4"></div>
        <div className="skeleton h-4 w-full"></div>
        <div className="skeleton h-4 w-5/6"></div>
        <div className="skeleton h-32 w-full"></div>
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="bg-white rounded-lg shadow p-6" role="status" aria-label="Loading chart">
        <div className="skeleton h-6 w-1/3 mb-4"></div>
        <div className="skeleton h-64 w-full"></div>
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden" role="status" aria-label="Loading table">
        <div className="skeleton h-12 w-full"></div>
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="skeleton h-16 w-full mt-1"></div>
        ))}
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  return null;
};

export default SkeletonLoader;
