
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input: React.FC<InputProps> = ({ className, ...props }) => {
  return (
    <input
      className={`w-full bg-primary border border-accent rounded-md px-3 py-2 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-highlight focus:border-transparent transition-colors ${className}`}
      {...props}
    />
  );
};
