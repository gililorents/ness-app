import { configureStore } from '@reduxjs/toolkit';
import categoryReducer from './user.slice';

export const store = configureStore({
  reducer: {
    users: categoryReducer,
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;