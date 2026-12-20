import { configureStore } from '@reduxjs/toolkit';
import appReducer from './appSlice';
import authReducer from './authSlice';
import cartReducer from './cartSlice';
import notificationReducer from './notificationSlice';
import toastReducer from './toastSlice';

export const store = configureStore({
  reducer: {
    app: appReducer,
    auth: authReducer,
    cart: cartReducer,
    notifications: notificationReducer,
    toast: toastReducer,
  },
});

export default store;
