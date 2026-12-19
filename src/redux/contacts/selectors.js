import { createSelector } from '@reduxjs/toolkit';
import { selectNameFilter } from '../filters/selectors.js';

export const selectContacts = (state) => state.contacts.items;
export const selectLoading = (state) => state.contacts.loading;
export const selectError = (state) => state.contacts.error;

export const selectFilteredContacts = createSelector(
  [selectContacts, selectNameFilter],
  (contacts, filter) => {
    const query = filter.trim().toLowerCase();
    const phoneQuery = query.replace(/\D/g, '');
    return contacts.filter(
      ({ name, number }) =>
        name.toLowerCase().includes(query) ||
        number.toLowerCase().includes(query) ||
        (phoneQuery &&
          /^[\d\s()+-]+$/.test(query) &&
          number.replace(/\D/g, '').includes(phoneQuery)),
    );
  },
);
