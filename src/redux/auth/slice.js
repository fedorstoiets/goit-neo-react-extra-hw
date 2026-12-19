import { createSlice } from '@reduxjs/toolkit';
import { sessionExpired } from './actions.js';
import { login, logout, refreshUser, register } from './operations.js';

const initialState = {
  user: { name: null, email: null },
  token: null,
  isLoggedIn: false,
  isRefreshing: false,
  loading: false,
  error: null,
};

function handlePending(state) {
  state.loading = true;
  state.error = null;
}

function handleAuthenticated(state, action) {
  state.user = action.payload.user;
  state.token = action.payload.token;
  state.isLoggedIn = true;
  state.loading = false;
  state.error = null;
}

function handleRejected(state, action) {
  state.loading = false;
  state.error = action.payload ?? 'Authentication failed.';
}

function clearSession(state, error = null) {
  Object.assign(state, initialState, { user: { name: null, email: null }, error });
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, handlePending)
      .addCase(register.fulfilled, handleAuthenticated)
      .addCase(register.rejected, handleRejected)
      .addCase(login.pending, handlePending)
      .addCase(login.fulfilled, handleAuthenticated)
      .addCase(login.rejected, handleRejected)
      .addCase(logout.pending, handlePending)
      .addCase(logout.fulfilled, (state) => clearSession(state))
      .addCase(logout.rejected, (state, action) =>
        clearSession(state, action.payload ?? 'Signed out locally.'),
      )
      .addCase(refreshUser.pending, (state) => {
        state.isRefreshing = true;
        state.error = null;
      })
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isLoggedIn = true;
        state.isRefreshing = false;
        state.error = null;
      })
      .addCase(refreshUser.rejected, (state, action) =>
        clearSession(state, action.payload ?? 'Please log in again.'),
      )
      .addCase(sessionExpired, (state) =>
        clearSession(state, 'Your session expired. Please log in again.'),
      );
  },
});

export default authSlice.reducer;
