import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { checkHealth } from '../services/healthService';

export const fetchServerHealth = createAsyncThunk(
  'app/fetchServerHealth',
  async (_, { rejectWithValue }) => {
    try {
      return await checkHealth();
    } catch (err) {
      return rejectWithValue(err.message || 'Health check failed');
    }
  }
);

const appSlice = createSlice({
  name: 'app',
  initialState: {
    health: null,
    healthStatus: 'idle',
    healthError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchServerHealth.pending, (state) => {
        state.healthStatus = 'loading';
        state.healthError = null;
      })
      .addCase(fetchServerHealth.fulfilled, (state, action) => {
        state.healthStatus = 'succeeded';
        state.health = action.payload;
      })
      .addCase(fetchServerHealth.rejected, (state, action) => {
        state.healthStatus = 'failed';
        state.healthError = action.payload;
      });
  },
});

export default appSlice.reducer;
