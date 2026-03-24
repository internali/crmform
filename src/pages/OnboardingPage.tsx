import FormLayout from '../components/layout/FormLayout';
import { useAppSelector } from '../store/store';
import Step1BasicDetails from '../steps/Step1BasicDetails';
import Step2ServicesVolumes from '../steps/Step2ServicesVolumes';
import Step3Modules from '../steps/Step3Modules';
import Step4LeadStages from '../steps/Step4LeadStages';
import Step5ApplicationForm from '../steps/Step5ApplicationForm';
import Step6DomainDocuments from '../steps/Step6DomainDocuments';
import ThankYouPage from './ThankYouPage';

const STEP_TITLES: Record<number, string> = {
  1: 'Step 1',
  2: 'Step 2',
  3: 'Step 3',
  4: 'Step 4',
  5: 'Step 5',
  6: 'Step 6',
};

const STEP_COMPONENTS: Record<number, React.FC> = {
  1: Step1BasicDetails,
  2: Step2ServicesVolumes,
  3: Step3Modules,
  4: Step4LeadStages,
  5: Step5ApplicationForm,
  6: Step6DomainDocuments,
};

export default function OnboardingPage() {
  const currentStep = useAppSelector((s) => s.wizard.currentStep);

  if (currentStep === 7) {
    return <ThankYouPage />;
  }

  const StepComponent = STEP_COMPONENTS[currentStep];

  return (
    <FormLayout title={STEP_TITLES[currentStep]}>
      {StepComponent ? <StepComponent /> : <div>Unknown step</div>}
    </FormLayout>
  );
}
