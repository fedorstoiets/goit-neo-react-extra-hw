import { createSlice } from '@reduxjs/toolkit';
import { addContact, deleteContact, fetchContacts, updateContact } from './operations.js';
import { login, logout, refreshUser, register } from '../auth/operations.js';
import { sessionExpired } from '../auth/actions.js';

const initialState = { items: [], loading: false, error: null, requestId: null };

function pending(state, action) {
  state.loading = true;
  state.error = null;
  state.requestId = action.meta.requestId;
}

function finish(state, action) {
  if (state.requestId !== action.meta.requestId) return false;
  state.loading = false;
  state.requestId = null;
  state.error = null;
  return true;
}

function rejected(state, action) {
  if (finish(state, action)) state.error = action.payload ?? 'Contact request failed.';
}

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchContacts.pending, pending)
      .addCase(fetchContacts.fulfilled, (state, action) => {
        if (finish(state, action)) state.items = action.payload;
      })
      .addCase(fetchContacts.rejected, rejected)
      .addCase(addContact.pending, pending)
      .addCase(addContact.fulfilled, (state, action) => {
        if (finish(state, action)) state.items.push(action.payload);
      })
      .addCase(addContact.rejected, rejected)
      .addCase(deleteContact.pending, pending)
      .addCase(deleteContact.fulfilled, (state, action) => {
        if (finish(state, action))
          state.items = state.items.filter(({ id }) => id !== action.payload);
      })
      .addCase(deleteContact.rejected, rejected)
      .addCase(updateContact.pending, pending)
      .addCase(updateContact.fulfilled, (state, action) => {
        if (finish(state, action)) {
          state.items = state.items.map((item) =>
            item.id === action.payload.id ? action.payload : item,
          );
        }
      })
      .addCase(updateContact.rejected, rejected)
      .addCase(logout.pending, () => initialState)
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(login.fulfilled, () => initialState)
      .addCase(register.fulfilled, () => initialState)
      .addCase(refreshUser.rejected, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default contactsSlice.reducer;
