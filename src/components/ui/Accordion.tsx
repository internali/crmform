import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Checkbox from './Checkbox';

interface AccordionItemProps {
  title: string;
  checked: boolean;
  onCheckChange: (val: boolean) => void;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function AccordionItem({ title, checked, onCheckChange, subtitle, defaultOpen = false, children }: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3 bg-white cursor-pointer"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          <Checkbox checked={checked} onChange={onCheckChange} />
          <div>
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            {subtitle && <p className="text-xs text-primary cursor-pointer hover:underline">{subtitle}</p>}
          </div>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-text-secondary" /> : <ChevronDown className="w-5 h-5 text-text-secondary" />}
      </div>
      {open && <div className="px-4 pb-4 pt-2 bg-gray-50 border-t border-border">{children}</div>}
    </div>
  );
}
