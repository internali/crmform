import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import ProgressBar from '../ui/ProgressBar';
import { useAppSelector } from '../../store/store';

interface FormLayoutProps {
  title?: string;
  children: ReactNode;
}

export default function FormLayout({ title, children }: FormLayoutProps) {
  const currentStep = useAppSelector((s) => s.wizard.currentStep);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-auto">
        <div className="p-8 flex-1">
          {/* Step header */}
          <div className="flex items-center gap-4 mb-6">
            {title && <h2 className="text-lg font-semibold text-text-primary underline underline-offset-4 decoration-primary">{title}</h2>}
            <ProgressBar currentStep={currentStep} totalSteps={6} />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
