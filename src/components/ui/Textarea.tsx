import type { TextareaHTMLAttributes } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'> {
  label: string;
  error?: string;
  registration?: UseFormRegisterReturn;
}

export default function Textarea({ label, error, registration, className = '', ...props }: TextareaProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-xs text-text-secondary font-medium">{label}</label>
      <textarea
        rows={3}
        className={`border rounded px-3 py-2 text-sm outline-none transition-colors bg-white resize-y ${
          error ? 'border-danger' : 'border-border focus:border-primary'
        }`}
        {...registration}
        {...props}
      />
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
