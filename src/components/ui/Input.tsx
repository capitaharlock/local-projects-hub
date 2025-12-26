import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const Input: React.FC<InputProps> = ({ label, className, ...props }) => {
  return (
    <div className="flex flex-col gap-2 mb-5">
      {label && <label className="text-sm font-medium text-gray-400 ml-1">{label}</label>}
      <input
        className={`
          flex h-11 w-full rounded-lg border border-gray-800 bg-[#0f0f0f] px-4 py-2 text-sm text-white 
          placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
          disabled:cursor-not-allowed disabled:opacity-50 transition-all shadow-sm
          ${className}
        `}
        {...props}
      />
    </div>
  );
};

export default Input;
