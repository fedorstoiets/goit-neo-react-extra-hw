import { createSlice } from '@reduxjs/toolkit';
import { login, logout, register } from '../auth/operations.js';
import { sessionExpired } from '../auth/actions.js';

const filtersSlice = createSlice({
  name: 'filters',
  initialState: { name: '' },
  reducers: {
    changeFilter(state, action) {
      state.name = action.payload;
    },
  },
  extraReducers: (builder) => {
    const clear = (state) => {
      state.name = '';
    };
    builder
      .addCase(logout.pending, clear)
      .addCase(login.fulfilled, clear)
      .addCase(register.fulfilled, clear)
      .addCase(sessionExpired, clear);
  },
});

export const { changeFilter } = filtersSlice.actions;
export default filtersSlice.reducer;
