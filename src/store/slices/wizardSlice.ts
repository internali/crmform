import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface WizardState {
  currentStep: number;
  maxCompletedStep: number;
}

const initialState: WizardState = {
  currentStep: 1,
  maxCompletedStep: 0,
};

const wizardSlice = createSlice({
  name: 'wizard',
  initialState,
  reducers: {
    nextStep(state) {
      if (state.currentStep <= 6) {
        state.maxCompletedStep = Math.max(state.maxCompletedStep, state.currentStep);
        state.currentStep += 1;
      }
    },
    prevStep(state) {
      if (state.currentStep > 1) {
        state.currentStep -= 1;
      }
    },
    goToStep(state, action: PayloadAction<number>) {
      const step = action.payload;
      if (step >= 1 && step <= 7) {
        state.currentStep = step;
      }
    },
    resetWizard(state) {
      state.currentStep = 1;
      state.maxCompletedStep = 0;
    },
  },
});

export const { nextStep, prevStep, goToStep, resetWizard } = wizardSlice.actions;
export default wizardSlice.reducer;
