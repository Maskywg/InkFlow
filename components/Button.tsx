import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading = false, 
  className = '',
  disabled,
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-lg transition-all duration-300 font-serif tracking-wider flex items-center justify-center gap-2 relative overflow-hidden group";
  
  const variants = {
    primary: "bg-stone-900 text-stone-100 hover:bg-stone-700 shadow-lg hover:shadow-xl border border-transparent",
    secondary: "bg-stone-200 text-stone-800 hover:bg-stone-300 border border-transparent",
    outline: "bg-transparent text-stone-800 border-2 border-stone-800 hover:bg-stone-800 hover:text-stone-100"
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      <span className="relative z-10">{children}</span>
      {/* Ink splash effect on hover could go here, but keeping it simple for CSS logic */}
    </button>
  );
};

export default Button;