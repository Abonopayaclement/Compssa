import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  image,
  className = '',
  footer,
  hoverable = true,
  onClick
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${
        hoverable ? 'hover:shadow-md hover:-translate-y-0.5 cursor-pointer' : ''
      } ${className}`}
    >
      {image && (
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          <img
            src={image}
            alt={title || 'Card Image'}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>
      )}
      <div className="p-6">
        {title && (
          <h3 className="text-lg font-semibold text-primary leading-snug">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="mt-1 text-sm font-medium text-slate-500">
            {subtitle}
          </p>
        )}
        <div className={title || subtitle ? 'mt-4 text-slate-600 text-sm' : 'text-slate-600 text-sm'}>
          {children}
        </div>
      </div>
      {footer && (
        <div className="border-t border-slate-50 bg-slate-50/50 px-6 py-4">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
