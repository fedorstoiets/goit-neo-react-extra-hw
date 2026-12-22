import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { PersistGate } from 'redux-persist/integration/react';
import App from '../src/components/App/App.jsx';
import { createPhonebookStore } from '../src/redux/store.js';
import { api } from '../src/services/api.js';

vi.mock('../src/services/api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, api: { get: vi.fn(), post: vi.fn(), delete: vi.fn(), patch: vi.fn() } };
});
const user = { name: 'Test User', email: 'test@example.com' };
const contact = { id: '1', name: 'Alex Morgan', number: '555-12-34' };
const instances = [];
let root;

function storageWithToken(token) {
  const data = new Map();
  if (token) data.set('persist:auth', JSON.stringify({ token: JSON.stringify(token) }));
  return {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => data.set(key, value),
    removeItem: async (key) => data.delete(key),
  };
}

function setup(path, token) {
  const instance = createPhonebookStore(storageWithToken(token));
  instances.push(instance);
  const view = render(
    <StrictMode>
      <Provider store={instance.store}>
        <PersistGate persistor={instance.persistor} loading={null}>
          <MemoryRouter initialEntries={[path]}>
            <App />
          </MemoryRouter>
        </PersistGate>
      </Provider>
    </StrictMode>,
    { container: root },
  );
  return { ...view, ...instance };
}

beforeEach(() => {
  vi.resetAllMocks();
  root = document.createElement('div');
  root.id = 'root';
  document.body.append(root);
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  }
  api.get.mockImplementation(async (url) => ({
    data: url === '/users/current' ? user : [contact],
  }));
  api.post.mockResolvedValue({ data: { user, token: 'token' } });
});
afterEach(async () => {
  cleanup();
  root.remove();
  for (const { persistor } of instances.splice(0)) {
    await persistor.flush();
    persistor.pause();
  }
});

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });
}

function signIn() {
  fill('Email', user.email);
  fill('Password', 'fake-password');
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('Phonebook routes and authenticated UI', () => {
  it('shows the public home with links to register and login', async () => {
    setup('/');
    expect(
      await screen.findByRole('heading', { name: 'Vibhu - Keep your contacts close.' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Register' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Contacts' })).toBeNull();
  });

  it('redirects an unauthenticated contact route to login without requesting contacts', async () => {
    setup('/contacts');
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy();
    expect(api.get).not.toHaveBeenCalled();
  });

  it('validates registration fields before submitting', async () => {
    setup('/register');
    await screen.findByRole('heading', { name: 'Create your account' });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Name is required')).toBeTruthy();
    expect(await screen.findByText('Email is required')).toBeTruthy();
    expect(await screen.findByText('Password is required')).toBeTruthy();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('registers and redirects to the private contact page', async () => {
    setup('/register');
    await screen.findByRole('heading', { name: 'Create your account' });
    fill('Name', user.name);
    fill('Email', user.email);
    fill('Password', 'fake-password');
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Alex Morgan', { exact: true })).toBeTruthy();
    expect(screen.getByText('Hello, Test User')).toBeTruthy();
    expect(api.post).toHaveBeenCalledWith(
      '/users/signup',
      { ...user, password: 'fake-password' },
      expect.any(Object),
    );
  });

  it('logs in, retrieves contacts and exposes UserMenu', async () => {
    setup('/login');
    await screen.findByRole('heading', { name: 'Welcome back' });
    signIn();
    expect(await screen.findByText('Alex Morgan', { exact: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Register' })).toBeNull();
  });

  it('restores authorization and contacts when loading /contacts from a saved token', async () => {
    const { store } = setup('/contacts', 'saved-token');
    expect(await screen.findByText('Alex Morgan', { exact: true })).toBeTruthy();
    expect(store.getState().auth.isLoggedIn).toBe(true);
    expect(api.get.mock.calls.filter(([url]) => url === '/users/current')).toHaveLength(1);
    expect(api.get.mock.calls.filter(([url]) => url === '/contacts')).toHaveLength(1);
  });

  it('redirects signed-in users away from public authentication routes', async () => {
    setup('/register', 'saved-token');
    expect(await screen.findByText('Alex Morgan', { exact: true })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Create your account' })).toBeNull();
  });

  it('searches contacts by phone number as well as name', async () => {
    setup('/contacts', 'saved-token');
    await screen.findByText('Alex Morgan', { exact: true });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '5551234' } });
    expect(screen.getByText('Alex Morgan', { exact: true })).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'not found' } });
    expect(screen.getByText('No matching contacts.')).toBeTruthy();
  });

  it('asks to confirm deletion and supports cancellation', async () => {
    setup('/contacts', 'saved-token');
    await screen.findByText('Alex Morgan', { exact: true });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Alex Morgan' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete contact' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(api.delete).not.toHaveBeenCalled();
  });

  it('clears private contacts and protects route after logout', async () => {
    const { store } = setup('/contacts', 'saved-token');
    await screen.findByText('Alex Morgan', { exact: true });
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy();
    expect(store.getState().contacts.items).toEqual([]);
    expect(screen.queryByText('Alex Morgan')).toBeNull();
  });

  it('shows 404 page', async () => {
    setup('/missing');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
  });
});
