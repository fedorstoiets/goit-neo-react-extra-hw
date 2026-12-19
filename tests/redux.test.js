import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPhonebookStore } from '../src/redux/store.js';
import { api } from '../src/services/api.js';
import { register, login, logout, refreshUser } from '../src/redux/auth/operations.js';
import { selectFilteredContacts } from '../src/redux/contacts/selectors.js';
import {
  addContact,
  deleteContact,
  fetchContacts,
  updateContact,
} from '../src/redux/contacts/operations.js';
import { changeFilter } from '../src/redux/filters/slice.js';

vi.mock('../src/services/api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, api: { get: vi.fn(), post: vi.fn(), delete: vi.fn(), patch: vi.fn() } };
});

const user = { name: 'Test User', email: 'test@example.com' };
const credentials = { ...user, password: 'test-password' };
const session = { user, token: 'example-token' };
const contact = { id: '1', name: 'Alex Morgan', number: '555-12-34' };
const instances = [];

function memoryStorage() {
  const data = new Map();
  return {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => data.set(key, value),
    removeItem: async (key) => data.delete(key),
  };
}

async function newStore(storage = memoryStorage()) {
  const instance = createPhonebookStore(storage);
  instances.push(instance);
  await vi.waitFor(() => expect(instance.persistor.getState().bootstrapped).toBe(true));
  return { ...instance, storage };
}

async function authenticate(store, token = session.token) {
  api.post.mockResolvedValueOnce({ data: { user, token } });
  await store.dispatch(login({ email: user.email, password: credentials.password })).unwrap();
}

beforeEach(() => vi.resetAllMocks());
afterEach(async () => {
  for (const { persistor } of instances.splice(0)) {
    await persistor.flush();
    persistor.pause();
  }
});

describe('Auth operations and token persistence', () => {
  it('starts signed out and makes no contact request without auth', async () => {
    const { store } = await newStore();
    expect(store.getState().auth).toMatchObject({
      user: { name: null, email: null },
      token: null,
      isLoggedIn: false,
      isRefreshing: false,
    });
    const result = await store.dispatch(fetchContacts());
    expect(result.meta.condition).toBe(true);
    expect(api.get).not.toHaveBeenCalled();
  });

  it('registers a user and stores only the token in persistence', async () => {
    const { store, storage, persistor } = await newStore();
    api.post.mockResolvedValue({ data: session });
    expect(register.typePrefix).toBe('auth/register');
    await store.dispatch(register(credentials)).unwrap();
    expect(api.post).toHaveBeenCalledWith('/users/signup', credentials, expect.any(Object));
    expect(store.getState().auth).toMatchObject({ ...session, isLoggedIn: true });
    await persistor.flush();
    const saved = JSON.parse(await storage.getItem('persist:auth'));
    expect(Object.keys(saved).sort()).toEqual(['_persist', 'token']);
    expect(JSON.parse(saved.token)).toBe(session.token);
    expect(await storage.getItem('persist:contacts')).toBeNull();
  });

  it('logs in and sends the bearer token on contacts requests', async () => {
    const { store } = await newStore();
    await authenticate(store);
    api.get.mockResolvedValue({ data: [contact] });
    await store.dispatch(fetchContacts()).unwrap();
    expect(api.get).toHaveBeenCalledWith(
      '/contacts',
      expect.objectContaining({ headers: { Authorization: 'Bearer example-token' } }),
    );
    expect(store.getState().contacts.items).toEqual([contact]);
  });

  it('reports login failure with no token', async () => {
    const { store } = await newStore();
    api.post.mockRejectedValue({ response: { status: 400 } });
    const result = await store.dispatch(login({ email: user.email, password: 'wrong' }));
    expect(result.meta.rejectedWithValue).toBe(true);
    expect(store.getState().auth).toMatchObject({
      token: null,
      isLoggedIn: false,
      loading: false,
      error: expect.stringMatching(/Login failed/),
    });
  });

  it('restores a saved session in a fresh store using current-user endpoint', async () => {
    const first = await newStore();
    await authenticate(first.store);
    await first.persistor.flush();
    first.persistor.pause();
    const { store } = await newStore(first.storage);
    expect(store.getState().auth).toMatchObject({ token: session.token, isLoggedIn: false });
    expect(store.getState().contacts.items).toEqual([]);
    api.get.mockResolvedValueOnce({ data: user });
    await store.dispatch(refreshUser()).unwrap();
    expect(api.get).toHaveBeenCalledWith(
      '/users/current',
      expect.objectContaining({ headers: { Authorization: 'Bearer example-token' } }),
    );
    expect(store.getState().auth).toMatchObject({ user, isLoggedIn: true, isRefreshing: false });
  });

  it('clears an invalid saved token after failed refresh', async () => {
    const storage = memoryStorage();
    await storage.setItem('persist:auth', JSON.stringify({ token: JSON.stringify('expired') }));
    const { store, persistor } = await newStore(storage);
    api.get.mockRejectedValue({ response: { status: 401 } });
    await store.dispatch(refreshUser());
    expect(store.getState().auth).toMatchObject({
      token: null,
      isLoggedIn: false,
      isRefreshing: false,
    });
    await persistor.flush();
    expect(JSON.parse(JSON.parse(await storage.getItem('persist:auth')).token)).toBeNull();
  });

  it('clears contacts, filter, and session when logging out', async () => {
    const { store, persistor, storage } = await newStore();
    await authenticate(store);
    api.get.mockResolvedValue({ data: [contact] });
    await store.dispatch(fetchContacts());
    store.dispatch(changeFilter('Alex'));
    api.post.mockResolvedValueOnce({ data: {} });
    await store.dispatch(logout()).unwrap();
    expect(api.post).toHaveBeenCalledWith(
      '/users/logout',
      null,
      expect.objectContaining({ headers: { Authorization: 'Bearer example-token' } }),
    );
    expect(store.getState().contacts.items).toEqual([]);
    expect(store.getState().filters.name).toBe('');
    expect(store.getState().auth).toMatchObject({ token: null, isLoggedIn: false });
    await persistor.flush();
    expect(JSON.parse(JSON.parse(await storage.getItem('persist:auth')).token)).toBeNull();
  });

  it('still clears the local session and contacts if logout HTTP fails', async () => {
    const { store } = await newStore();
    await authenticate(store);
    api.get.mockResolvedValue({ data: [contact] });
    await store.dispatch(fetchContacts());
    api.post.mockRejectedValue({ response: { status: 500 } });
    await store.dispatch(logout());
    expect(store.getState().auth).toMatchObject({ isLoggedIn: false, token: null });
    expect(store.getState().contacts.items).toEqual([]);
  });

  it('ignores an old contact response after sign-out and another login', async () => {
    const { store } = await newStore();
    await authenticate(store);
    let resolve;
    api.get.mockReturnValueOnce(new Promise((done) => (resolve = done)));
    const old = store.dispatch(fetchContacts());
    api.post.mockResolvedValueOnce({ data: {} });
    await store.dispatch(logout());
    await authenticate(store, 'other-account-token');
    api.get.mockResolvedValueOnce({ data: [{ id: '2', name: 'Other Account', number: '444' }] });
    await store.dispatch(fetchContacts());
    resolve({ data: [contact] });
    await old;
    expect(store.getState().contacts.items).toEqual([
      { id: '2', name: 'Other Account', number: '444' },
    ]);
  });
});

describe('Private contacts', () => {
  it('uses authenticated POST, PATCH and DELETE without local persistence', async () => {
    const { store } = await newStore();
    await authenticate(store);
    api.post.mockResolvedValueOnce({ data: contact });
    await store.dispatch(addContact({ name: contact.name, number: contact.number })).unwrap();
    expect(api.post).toHaveBeenCalledWith(
      '/contacts',
      { name: contact.name, number: contact.number },
      expect.objectContaining({ headers: { Authorization: 'Bearer example-token' } }),
    );
    const edited = { ...contact, name: 'Alex Updated' };
    api.patch.mockResolvedValueOnce({ data: edited });
    await store.dispatch(updateContact(edited)).unwrap();
    expect(store.getState().contacts.items).toEqual([edited]);
    expect(api.patch).toHaveBeenCalledWith(
      '/contacts/1',
      { name: edited.name, number: edited.number },
      expect.objectContaining({ headers: { Authorization: 'Bearer example-token' } }),
    );
    api.delete.mockResolvedValueOnce({ data: edited });
    await store.dispatch(deleteContact(contact.id)).unwrap();
    expect(api.delete).toHaveBeenCalledWith(
      '/contacts/1',
      expect.objectContaining({ headers: { Authorization: 'Bearer example-token' } }),
    );
    expect(store.getState().contacts.items).toEqual([]);
  });

  it('handles an expired private request by clearing auth and contacts', async () => {
    const { store } = await newStore();
    await authenticate(store);
    api.get.mockResolvedValueOnce({ data: [contact] });
    await store.dispatch(fetchContacts());
    api.delete.mockRejectedValueOnce({ response: { status: 401 } });
    await store.dispatch(deleteContact(contact.id));
    expect(store.getState().auth).toMatchObject({
      token: null,
      isLoggedIn: false,
      error: expect.stringMatching(/expired/),
    });
    expect(store.getState().contacts.items).toEqual([]);
  });

  it('keeps the list and reports transient contact request failures', async () => {
    const { store } = await newStore();
    await authenticate(store);
    api.get.mockResolvedValueOnce({ data: [contact] });
    await store.dispatch(fetchContacts());
    api.delete.mockRejectedValueOnce({ response: { status: 500 } });
    const result = await store.dispatch(deleteContact(contact.id));
    expect(result.meta.rejectedWithValue).toBe(true);
    expect(store.getState().contacts).toMatchObject({
      items: [contact],
      loading: false,
      error: 'Unable to delete contact.',
    });
  });

  it('memoizes both name and normalized phone filters', () => {
    const state = { contacts: { items: [contact], loading: false }, filters: { name: 'aLeX' } };
    const result = selectFilteredContacts(state);
    expect(result).toEqual([contact]);
    expect(
      selectFilteredContacts({ ...state, contacts: { ...state.contacts, loading: true } }),
    ).toBe(result);
    expect(selectFilteredContacts({ ...state, filters: { name: '5551234' } })).toEqual([contact]);
    expect(selectFilteredContacts({ ...state, filters: { name: 'other' } })).toEqual([]);
  });
});
