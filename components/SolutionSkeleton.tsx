
import React from 'react';

const SkeletonBox: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`bg-gray-200 rounded ${className} animate-shimmer`}></div>
);

export const SolutionSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200/50">
        <div className="p-6 sm:p-8">
          <SkeletonBox className="h-9 w-3/4" />
          <SkeletonBox className="h-5 w-1/4 mt-4" />
        </div>
        <div className="bg-slate-50/70 p-6 sm:p-8 grid md:grid-cols-2 gap-8">
          <div>
            <SkeletonBox className="h-6 w-1/2 mb-4" />
            <div className="space-y-3">
              <SkeletonBox className="h-5 w-full" />
              <SkeletonBox className="h-5 w-5/6" />
              <SkeletonBox className="h-5 w-full" />
            </div>
          </div>
          <div>
            <SkeletonBox className="h-6 w-1/3 mb-4" />
            <div className="space-y-3">
              <SkeletonBox className="h-5 w-full" />
              <SkeletonBox className="h-5 w-3/4" />
            </div>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <SkeletonBox className="h-7 w-1/3 mb-6" />
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center p-4 border border-slate-200 rounded-lg">
                <SkeletonBox className="w-8 h-8 rounded-full mr-4" />
                <SkeletonBox className="h-6 flex-grow" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
