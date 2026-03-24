import { Check } from 'lucide-react';

interface CheckboxCardProps {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}

export default function CheckboxCard({ label, checked, onChange }: CheckboxCardProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-3 px-4 py-3 border rounded text-sm text-left transition-colors cursor-pointer ${
        checked
          ? 'border-primary bg-blue-50 text-primary font-medium'
          : 'border-border bg-white text-text-primary hover:border-gray-400'
      }`}
    >
      <span
        className={`flex items-center justify-center w-5 h-5 border-2 rounded shrink-0 ${
          checked ? 'bg-primary border-primary' : 'border-border'
        }`}
      >
        {checked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
      </span>
      {label}
    </button>
  );
}
