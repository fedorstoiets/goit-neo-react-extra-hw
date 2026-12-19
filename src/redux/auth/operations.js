import { createAsyncThunk } from '@reduxjs/toolkit';
import { api, authorized, requestError } from '../../services/api.js';

const canAuthenticate = (_, { getState }) => {
  const { isLoggedIn, loading, isRefreshing, token } = getState().auth;
  return !isLoggedIn && !loading && !isRefreshing && !token;
};

function userData(user) {
  if (typeof user?.name !== 'string' || typeof user?.email !== 'string') {
    throw new Error('Invalid user response');
  }
  return { name: user.name, email: user.email };
}

function sessionData(data) {
  if (typeof data?.token !== 'string' || !data.token) {
    throw new Error('Invalid session response');
  }
  return { user: userData(data.user), token: data.token };
}

export const register = createAsyncThunk(
  'auth/register',
  async (credentials, thunkAPI) => {
    try {
      const { data } = await api.post('/users/signup', credentials, { signal: thunkAPI.signal });
      return sessionData(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        requestError(error, 'Registration failed. Check your details or try another email.'),
      );
    }
  },
  { condition: canAuthenticate },
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, thunkAPI) => {
    try {
      const { data } = await api.post('/users/login', credentials, { signal: thunkAPI.signal });
      return sessionData(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        requestError(error, 'Login failed. Check your email and password.'),
      );
    }
  },
  { condition: canAuthenticate },
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, thunkAPI) => {
    try {
      const { token } = thunkAPI.getState().auth;
      await api.post('/users/logout', null, authorized(token, thunkAPI.signal));
    } catch (error) {
      return thunkAPI.rejectWithValue(
        requestError(error, 'Server logout could not be confirmed. You are signed out locally.'),
      );
    }
  },
  { condition: (_, { getState }) => getState().auth.isLoggedIn && !getState().auth.loading },
);

export const refreshUser = createAsyncThunk(
  'auth/refresh',
  async (_, thunkAPI) => {
    try {
      const { token } = thunkAPI.getState().auth;
      const { data } = await api.get('/users/current', authorized(token, thunkAPI.signal));
      return userData(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        requestError(error, 'Could not restore your session. Please log in again.'),
      );
    }
  },
  {
    condition: (_, { getState }) => {
      const { token, isRefreshing, isLoggedIn, loading } = getState().auth;
      return Boolean(token) && !isRefreshing && !isLoggedIn && !loading;
    },
  },
);
