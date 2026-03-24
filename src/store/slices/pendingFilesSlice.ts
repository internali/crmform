import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// File objects are not serializable, so we store them outside Redux
const crmFileStore = new Map<number, File>();
const onboardingFileStore = new Map<string, File>();

export function getCrmFile(docTypeId: number): File | undefined {
  return crmFileStore.get(docTypeId);
}

export function getOnboardingFile(code: string): File | undefined {
  return onboardingFileStore.get(code);
}

export function getAllCrmFiles(): Map<number, File> {
  return crmFileStore;
}

export function getAllOnboardingFiles(): Map<string, File> {
  return onboardingFileStore;
}

interface PendingFileEntry {
  fileName: string;
}

interface PendingFilesState {
  crmDocs: Record<number, PendingFileEntry>;
  onboardingDocs: Record<string, PendingFileEntry>;
}

const initialState: PendingFilesState = {
  crmDocs: {},
  onboardingDocs: {},
};

const pendingFilesSlice = createSlice({
  name: 'pendingFiles',
  initialState,
  reducers: {
    addCrmDoc(state, action: PayloadAction<{ docTypeId: number; file: File }>) {
      const { docTypeId, file } = action.payload;
      crmFileStore.set(docTypeId, file);
      state.crmDocs[docTypeId] = { fileName: file.name };
    },
    removeCrmDoc(state, action: PayloadAction<number>) {
      crmFileStore.delete(action.payload);
      delete state.crmDocs[action.payload];
    },
    addOnboardingDoc(state, action: PayloadAction<{ code: string; file: File }>) {
      const { code, file } = action.payload;
      onboardingFileStore.set(code, file);
      state.onboardingDocs[code] = { fileName: file.name };
    },
    removeOnboardingDoc(state, action: PayloadAction<string>) {
      onboardingFileStore.delete(action.payload);
      delete state.onboardingDocs[action.payload];
    },
    clearAll(state) {
      crmFileStore.clear();
      onboardingFileStore.clear();
      state.crmDocs = {};
      state.onboardingDocs = {};
    },
  },
});

export const {
  addCrmDoc,
  removeCrmDoc,
  addOnboardingDoc,
  removeOnboardingDoc,
  clearAll,
} = pendingFilesSlice.actions;

export default pendingFilesSlice.reducer;
