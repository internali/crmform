interface RadioCardProps {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

export default function RadioCard({ checked, onChange, label, disabled, className = '' }: RadioCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-all cursor-pointer hover:shadow-md ${
        checked
          ? 'border-primary bg-blue-50/50 shadow-sm'
          : 'border-border bg-white hover:border-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      <span
        className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
          checked ? 'border-primary' : 'border-gray-300'
        }`}
      >
        {checked && <span className="w-2 h-2 rounded-full bg-primary" />}
      </span>
      <span className={`text-[11px] leading-tight ${checked ? 'text-primary font-medium' : 'text-text-primary'}`}>
        {label}
      </span>
    </button>
  );
}