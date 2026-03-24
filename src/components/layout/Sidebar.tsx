import { useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/store';
import { goToStep } from '../../store/slices/wizardSlice';

const STEPS = [
  { num: 1, label: 'Basic Details' },
  { num: 2, label: 'Services and Volumes' },
  { num: 3, label: 'Modules and Subscriptions' },
  { num: 4, label: 'Lead Stages & Tags' },
  { num: 5, label: 'Application Form' },
  { num: 6, label: 'Domain & Upload' },
  { num: 7, label: 'Complete' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { currentStep, maxCompletedStep } = useAppSelector((s) => s.wizard);
  const dispatch = useAppDispatch();

  return (
    <aside
      className={`relative flex flex-col bg-linear-to-b from-sidebar-start to-sidebar-end text-white transition-all duration-300 shrink-0 py-6 ${
        collapsed ? 'w-16 px-2' : 'w-64 px-3'
      }`}
    >
      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 z-10 w-6 h-6 rounded-full bg-white text-primary shadow-md flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Steps */}
      <nav className="mt-2 flex flex-col items-start">
        {STEPS.map(({ num, label }, i) => {
          const isActive = num === currentStep;
          const isCompleted = num <= maxCompletedStep;
          const isLast = num === 7;
          const canClick = !isLast || isCompleted;

          return (
            <div key={num} className={`flex flex-col ${collapsed ? 'items-center w-full' : 'items-start'}`}>
              {/* Step row */}
              <button
                type="button"
                onClick={() => canClick && dispatch(goToStep(num))}
                className={`flex items-center gap-4 py-2 transition-all ${
                  canClick ? 'cursor-pointer' : 'cursor-default'
                } ${collapsed ? 'justify-center w-full' : ''}`}
              >
                {/* Circle */}
                {isActive ? (
                  <div className="w-10 h-10 rounded-full border-[3px] border-white flex items-center justify-center shrink-0 shadow-lg">
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-sm font-bold text-white">{num}</span>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isCompleted
                        ? 'bg-white shadow-md'
                        : isLast
                          ? 'bg-white/30'
                          : 'bg-white shadow-md'
                    }`}
                  >
                    <span
                      className={`text-sm font-bold ${
                        isCompleted
                          ? 'text-sidebar-start'
                          : isLast
                            ? 'text-white/70'
                            : 'text-sidebar-start'
                      }`}
                    >
                      {num}
                    </span>
                  </div>
                )}

                {/* Label (hidden when collapsed) */}
                {!collapsed && (
                  <span
                    className={`text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-white'
                        : isLast && !isCompleted
                          ? 'text-white/50'
                          : 'text-white'
                    }`}
                  >
                    {label}
                  </span>
                )}
              </button>

              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div className={`${collapsed ? 'mx-auto' : 'ml-[19px]'}`}>
                  <div
                    className={`w-0.5 h-8 ${
                      num <= maxCompletedStep ? 'bg-white/70' : 'bg-white/25'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
