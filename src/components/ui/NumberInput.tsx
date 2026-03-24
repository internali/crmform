import type { InputHTMLAttributes } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'type'> {
  label: string;
  error?: string;
  registration?: UseFormRegisterReturn;
}

export default function NumberInput({ label, error, registration, className = '', ...props }: NumberInputProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-xs text-text-secondary font-medium">{label}</label>
      <input
        type="number"
        min={0}
        className={`border rounded px-3 py-2 text-sm outline-none transition-colors bg-white ${
          error ? 'border-danger' : 'border-border focus:border-primary'
        }`}
        {...registration}
        {...props}
      />
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
