import type { SelectHTMLAttributes } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface Option {
  value: string;
  label: string;
}

interface SelectDropdownProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name'> {
  label: string;
  options: Option[];
  error?: string;
  registration?: UseFormRegisterReturn;
  placeholder?: string;
}

export default function SelectDropdown({ label, options, error, registration, placeholder, className = '', ...props }: SelectDropdownProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-xs text-text-secondary font-medium">{label}</label>
      <select
        className={`border rounded px-3 py-2 text-sm outline-none transition-colors bg-white appearance-none ${
          error ? 'border-danger' : 'border-border focus:border-primary'
        }`}
        {...registration}
        {...props}
      >
        <option value="">{placeholder ?? `Select ${label}`}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
