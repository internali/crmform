import { useAppSelector, useAppDispatch } from '../../store/store';
import { goToStep } from '../../store/slices/wizardSlice';
import { Check } from 'lucide-react';

const STEPS = [
  { num: 1, label: 'Basic Details' },
  { num: 2, label: 'Services' },
  { num: 3, label: 'Modules' },
  { num: 4, label: 'Lead Stages' },
  { num: 5, label: 'App Form' },
  { num: 6, label: 'Domain & Docs' },
];

export default function StepIndicator() {
  const { currentStep, maxCompletedStep } = useAppSelector((s) => s.wizard);
  const dispatch = useAppDispatch();

  return (
    <div className="flex flex-col items-center gap-0">
      {STEPS.map(({ num, label }, i) => {
        const isActive = num === currentStep;
        const isCompleted = num <= maxCompletedStep;

        return (
          <div key={num} className="flex flex-col items-center">
            <button
              type="button"
              title={label}
              onClick={() => dispatch(goToStep(num))}
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all border-2 cursor-pointer ${
                isActive
                  ? 'bg-white text-primary border-white shadow-lg scale-110'
                  : isCompleted
                    ? 'bg-white/20 text-white border-white/40 hover:bg-white/30'
                    : 'bg-transparent text-white/60 border-white/20 hover:bg-white/10 hover:border-white/40'
              }`}
            >
              {isCompleted && !isActive ? <Check className="w-4 h-4" strokeWidth={3} /> : num}
            </button>
            {i < STEPS.length - 1 && (
              <div className={`w-0.5 h-8 ${num <= maxCompletedStep ? 'bg-white/60' : 'bg-white/20'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
