import { createSlice } from '@reduxjs/toolkit';
import { loginUser, registerUser } from './authSlice';

let nextToastId = 1;

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    items: [],
  },
  reducers: {
    addToast: {
      reducer: (state, action) => {
        state.items.push(action.payload);
      },
      prepare: ({ title, description = '', variant = 'info', duration = 4000 }) => ({
        payload: {
          id: `toast-${nextToastId++}`,
          title,
          description,
          variant,
          duration,
        },
      }),
    },
    removeToast: (state, action) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
    clearToasts: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { addToast, removeToast, clearToasts } = toastSlice.actions;
export default toastSlice.reducer;
