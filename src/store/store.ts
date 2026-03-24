import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { baseApi } from './api/baseApi';
import authReducer from './slices/authSlice';
import wizardReducer from './slices/wizardSlice';
import pendingFilesReducer from './slices/pendingFilesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    wizard: wizardReducer,
    pendingFiles: pendingFilesReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefault) =>
    getDefault({ serializableCheck: { ignoredActions: ['pendingFiles/addCrmDoc', 'pendingFiles/addOnboardingDoc'] } })
      .concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
