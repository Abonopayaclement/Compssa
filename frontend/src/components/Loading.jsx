import React from 'react';

const Loading = ({
  message = 'Loading...',
  fullScreen = false,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4'
  };

  const containerClasses = fullScreen
    ? 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm'
    : 'flex flex-col items-center justify-center p-8';

  return (
    <div className={containerClasses}>
      <div
        className={`animate-spin rounded-full border-primary border-t-accent ${sizeClasses[size]}`}
      ></div>
      {message && (
        <p className="mt-4 text-sm font-semibold text-slate-500 tracking-wide animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
};

export default Loading;
