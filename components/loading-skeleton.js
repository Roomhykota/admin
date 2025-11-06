import React from 'react';

const LoadingSkeleton = () => {
  return (
    <div className="mx-auto w-full max-w-4xl p-4">
      {/* Card Skeleton */}
      <div className="mb-8 w-full animate-pulse rounded-lg bg-gray-100 p-6 shadow-md">
        <div className="mb-4 h-6 w-3/4 rounded bg-gray-300"></div>
        <div className="mb-2 h-4 w-full rounded bg-gray-300"></div>
        <div className="mb-2 h-4 w-5/6 rounded bg-gray-300"></div>
        <div className="mb-2 h-4 w-4/6 rounded bg-gray-300"></div>
        <div className="mt-6 flex justify-end">
          <div className="h-8 w-24 rounded bg-gray-300"></div>
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="w-full overflow-hidden rounded-lg bg-white shadow">
        {/* Table Header */}
        <div className="border-b border-gray-200">
          <div className="flex p-4">
            <div className="mr-4 h-5 w-1/4 rounded bg-gray-300"></div>
            <div className="mr-4 h-5 w-1/4 rounded bg-gray-300"></div>
            <div className="mr-4 h-5 w-1/4 rounded bg-gray-300"></div>
            <div className="h-5 w-1/4 rounded bg-gray-300"></div>
          </div>
        </div>

        {/* Table Rows */}
        {[...Array(5)].map((_, index) => (
          <div key={index} className="animate-pulse border-b border-gray-200">
            <div className="flex p-4">
              <div className="mr-4 h-4 w-1/4 rounded bg-gray-200"></div>
              <div className="mr-4 h-4 w-1/4 rounded bg-gray-200"></div>
              <div className="mr-4 h-4 w-1/4 rounded bg-gray-200"></div>
              <div className="h-4 w-1/4 rounded bg-gray-200"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LoadingSkeleton;
