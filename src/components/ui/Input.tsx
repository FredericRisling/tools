import type { InputHTMLAttributes } from 'react';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  suffix?: string;
  error?: string;
  tooltip?: string;
  onChange: (value: string) => void;
}

export default function Input({
  label,
  suffix,
  error,
  tooltip,
  onChange,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {tooltip && (
          <span className="ml-1 text-gray-400 cursor-help" title={tooltip}>
            &#9432;
          </span>
        )}
      </label>
      <div className="relative">
        <input
          className={`block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            suffix ? 'pr-16' : ''
          } ${error ? 'border-red-300' : 'border-gray-300'}`}
          onChange={(e) => onChange(e.target.value)}
          {...props}
        />
        {suffix && (
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-sm text-gray-500 pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
