
import React from 'react';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' | 'accent', size?: 'sm' | 'md' | 'lg' }> = ({ 
  children, 
  className = '', 
  variant = 'primary',
  size = 'md',
  ...props 
}) => {
  const baseStyles = "rounded-lg font-bold transition-all focus:outline-none focus:ring-4 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center";
  
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  const variants = {
    primary: "bg-yellow-400 text-gray-700 hover:text-gray-100  hover:bg-blue-800 hover:shadow-lg shadow-sm border border-primaryDark/20",
    secondary: "bg-blue-800 text-gray-100 hover:text-gray-700  hover:bg-yellow-400 hover:shadow-lg shadow-sm border border-primaryDark/20",
    accent: "bg-accent text-slate-900 hover:bg-yellow-400 shadow-sm",
    outline: "border-2 border-slate-300 text-slate-700 hover:border-primary hover:text-blue-800 focus:ring-primary",
    ghost: "text-slate-600 hover:bg-slate-100"
  };

  return (
    <button 
      className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className = '', ...props }, ref) => (
  <input
    ref={ref}
    className={`w-full border-2 border-slate-300 bg-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-colors disabled:bg-slate-100 ${className}`}
    {...props}
  />
));
Input.displayName = 'Input';

export const TextArea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className = '', ...props }, ref) => (
  <textarea
    ref={ref}
    className={`w-full border-2 border-slate-300 bg-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-colors disabled:bg-slate-100 ${className}`}
    {...props}
  />
));
TextArea.displayName = 'TextArea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className = '', children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      className={`w-full border-2 border-slate-300 bg-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-colors appearance-none disabled:bg-slate-100 ${className}`}
      {...props}
    >
      {children}
    </select>
    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
      <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
    </div>
  </div>
));
Select.displayName = 'Select';

export const Card: React.FC<{ children: React.ReactNode, className?: string, onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <article 
    className={`bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer' : ''} ${className}`}
    onClick={onClick}
  >
    {children}
  </article>
);

export const Badge: React.FC<{ children: React.ReactNode, color?: 'blue' | 'green' | 'orange' | 'gray' | 'purple' | 'red' | 'accent', className?: string }> = ({ children, color = 'gray', className = '' }) => {
  const colors = {
    blue: "bg-blue-100 text-blue-800 border-blue-200",
    green: "bg-green-100 text-green-800 border-green-200",
    orange: "bg-orange-100 text-orange-800 border-orange-200",
    gray: "bg-slate-100 text-slate-800 border-slate-200",
    purple: "bg-purple-100 text-purple-800 border-purple-200",
    red: "bg-red-100 text-red-800 border-red-200",
    accent: "bg-accent/20 text-slate-900 border-accent/50",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${colors[color]} ${className}`}>
      {children}
    </span>
  );
};

export const Loader: React.FC = () => (
  <div className="flex justify-center items-center p-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary" aria-label="Loading content"></div>
    <span className="sr-only">Loading...</span>
  </div>
);

export const ProgressBar: React.FC<{ value: number, max: number, color?: string, className?: string, label?: string }> = ({ value, max, color = 'bg-primary', className = '', label }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="flex justify-between mb-1 text-sm font-medium">
          <span className="text-slate-700">{label}</span>
          <span className="text-slate-500">{value} ({percentage.toFixed(0)}%)</span>
        </div>
      )}
      <div className="w-full bg-slate-100 rounded-full h-2.5">
        <div 
          className={`h-2.5 rounded-full transition-all duration-500 ${color}`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};
