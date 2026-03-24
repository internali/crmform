import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: (val: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export default function Checkbox({ checked, onChange, label, disabled }: CheckboxProps) {
  return (
    <label className={`inline-flex items-center gap-2 select-none ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`flex items-center justify-center w-5 h-5 border-2 rounded transition-colors ${
          checked ? 'bg-primary border-primary' : 'bg-white border-border'
        } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {checked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
      </button>
      {label && <span className="text-sm text-text-primary">{label}</span>}
    </label>
  );
}
