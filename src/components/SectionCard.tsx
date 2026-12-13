import React from 'react';

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  icon,
  action,
  className = '',
  children,
}) => {
  return (
    <section
      className={`rounded-3xl border border-rosebrand-100/80 bg-white p-5 shadow-card ${className}`}
    >
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rosebrand-50 text-rosebrand-600">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-base font-bold text-gray-900">{title}</h2>
              )}
              {subtitle && (
                <p className="text-xs text-gray-500">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
};

