import { configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  persistReducer,
  persistStore,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './auth/slice.js';
import contactsReducer from './contacts/slice.js';
import filtersReducer from './filters/slice.js';

export function createPhonebookStore(storageEngine = storage) {
  const store = configureStore({
    devTools: false,
    reducer: {
      auth: persistReducer(
        { key: 'auth', storage: storageEngine, whitelist: ['token'] },
        authReducer,
      ),
      contacts: contactsReducer,
      filters: filtersReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
      }),
  });
  return { store, persistor: persistStore(store) };
}

export const { store, persistor } = createPhonebookStore();
