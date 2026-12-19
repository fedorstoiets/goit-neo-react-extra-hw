import { createAsyncThunk } from '@reduxjs/toolkit';
import { api, authorized, requestError } from '../../services/api.js';
import { sessionExpired } from '../auth/actions.js';

const canRequest = (_, { getState }) => {
  const { auth, contacts } = getState();
  return auth.isLoggedIn && Boolean(auth.token) && !auth.loading && !contacts.loading;
};

const options = (thunkAPI, token) => authorized(token, thunkAPI.signal);

function reject(error, thunkAPI, token, message) {
  const { auth } = thunkAPI.getState();
  if (error?.response?.status === 401 && auth.token === token && !auth.loading) {
    thunkAPI.dispatch(sessionExpired());
  }
  return thunkAPI.rejectWithValue(requestError(error, message));
}

function validContact(contact) {
  return (
    contact &&
    typeof contact.id === 'string' &&
    typeof contact.name === 'string' &&
    typeof contact.number === 'string'
  );
}

export const fetchContacts = createAsyncThunk(
  'contacts/fetchAll',
  async (_, thunkAPI) => {
    const { token } = thunkAPI.getState().auth;
    try {
      const { data } = await api.get('/contacts', options(thunkAPI, token));
      if (
        !Array.isArray(data) ||
        !data.every(validContact) ||
        new Set(data.map(({ id }) => id)).size !== data.length
      ) {
        throw new Error('Invalid contacts response');
      }
      return data;
    } catch (error) {
      return reject(error, thunkAPI, token, 'Unable to load contacts. Try refreshing.');
    }
  },
  { condition: canRequest },
);

export const addContact = createAsyncThunk(
  'contacts/addContact',
  async ({ name, number }, thunkAPI) => {
    const { token } = thunkAPI.getState().auth;
    try {
      const { data } = await api.post('/contacts', { name, number }, options(thunkAPI, token));
      if (!validContact(data)) throw new Error('Invalid contact response');
      return data;
    } catch (error) {
      return reject(error, thunkAPI, token, 'Unable to add contact.');
    }
  },
  { condition: canRequest },
);

export const deleteContact = createAsyncThunk(
  'contacts/deleteContact',
  async (id, thunkAPI) => {
    const { token } = thunkAPI.getState().auth;
    try {
      await api.delete(`/contacts/${encodeURIComponent(id)}`, options(thunkAPI, token));
      return id;
    } catch (error) {
      return reject(error, thunkAPI, token, 'Unable to delete contact.');
    }
  },
  { condition: canRequest },
);

export const updateContact = createAsyncThunk(
  'contacts/updateContact',
  async ({ id, name, number }, thunkAPI) => {
    const { token } = thunkAPI.getState().auth;
    try {
      const { data } = await api.patch(
        `/contacts/${encodeURIComponent(id)}`,
        { name, number },
        options(thunkAPI, token),
      );
      if (!validContact(data) || data.id !== id) throw new Error('Invalid updated contact');
      return data;
    } catch (error) {
      return reject(error, thunkAPI, token, 'Unable to update contact.');
    }
  },
  { condition: canRequest },
);
