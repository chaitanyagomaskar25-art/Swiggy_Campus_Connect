import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as authService from '../services/authService';

const ACCESS_TOKEN_KEY = 'scc_access_token';
const HAS_SESSION_KEY = 'scc_has_session';

const normalizeAuthPayload = (data) => {
  const accessToken = data.accessToken || data.token || null;
  const user = data.user
    ? { ...data.user, role: String(data.user.role || 'STUDENT').toUpperCase() }
    : null;
  return { ...data, accessToken, user };
};

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (token && token !== 'undefined' && token !== 'null') {
        const me = await authService.getMe();
        localStorage.setItem(HAS_SESSION_KEY, '1');
        return normalizeAuthPayload({ ...me, accessToken: token });
      }
      if (localStorage.getItem(HAS_SESSION_KEY) !== '1') {
        return rejectWithValue('No active session');
      }
      const refreshed = normalizeAuthPayload(await authService.refreshSession());
      if (refreshed.accessToken) {
        localStorage.setItem(ACCESS_TOKEN_KEY, refreshed.accessToken);
      }
      localStorage.setItem(HAS_SESSION_KEY, '1');
      return refreshed;
    } catch (err) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(HAS_SESSION_KEY);
      return rejectWithValue(err.message || 'Not authenticated');
    }
  },
  {
    condition: (_, { getState }) => !getState().auth.restoring,
  }
);

export const loginUser = createAsyncThunk('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const raw = await authService.login(credentials);
    const data = normalizeAuthPayload(raw);
    if (data.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
      localStorage.setItem(HAS_SESSION_KEY, '1');
    }
    return data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const registerUser = createAsyncThunk('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    const raw = await authService.register(payload);
    const data = normalizeAuthPayload(raw);
    if (data.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
      localStorage.setItem(HAS_SESSION_KEY, '1');
    }
    return data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await authService.logout();
  } finally {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(HAS_SESSION_KEY);
  }
});

export const uploadStudentVerification = createAsyncThunk(
  'auth/uploadStudentVerification',
  async (file, { rejectWithValue }) => {
    try {
      return await authService.uploadVerificationDocument(file);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'auth/updateUserProfile',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updateProfile(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    runnerProfile: null,
    accessToken: localStorage.getItem(ACCESS_TOKEN_KEY) || null,
    initialized: false,
    restoring: false,
    loading: false,
  },
  reducers: {
    setCredentials: (state, action) => {
      const { user, runnerProfile, accessToken } = action.payload;
      if (user) state.user = user;
      if (runnerProfile !== undefined) state.runnerProfile = runnerProfile;
      if (accessToken) {
        state.accessToken = accessToken;
        localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
        localStorage.setItem(HAS_SESSION_KEY, '1');
      }
    },
    clearAuth: (state) => {
      state.user = null;
      state.runnerProfile = null;
      state.accessToken = null;
      state.initialized = true;
      state.restoring = false;
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(HAS_SESSION_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.restoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.runnerProfile = action.payload.runnerProfile || null;
        state.accessToken = action.payload.accessToken;
        state.initialized = true;
        state.restoring = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.runnerProfile = null;
        state.accessToken = null;
        state.initialized = true;
        state.restoring = false;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.runnerProfile = action.payload.runnerProfile || null;
        state.accessToken = action.payload.accessToken;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.runnerProfile = action.payload.runnerProfile || null;
        state.accessToken = action.payload.accessToken;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state) => {
        state.loading = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.runnerProfile = null;
        state.accessToken = null;
        state.initialized = true;
      })
      .addCase(uploadStudentVerification.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
      });
  },
});

export const { setCredentials, clearAuth } = authSlice.actions;
export default authSlice.reducer;
