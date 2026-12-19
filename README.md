# Phonebook — Private contacts

Neoversity React extra homework: Working with users (Додаткова практика. Робота з користувачами).

This is the final extension of [Module 7](https://github.com/fedorstoiets/goit-neo-react-hw-module7), using the official [GoIT Connections API](https://connections-api.goit.global/docs/) instead of MockAPI. It supports registration, login, session restoration, and a private contact collection.

## Run locally

Use Node.js 22.12+ (or a compatible newer version) and npm.

```bash
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. The GoIT API is configured by default; no key, MockAPI account, or custom environment setup is required. Create your own application account from the Register page. Use fictional contacts for this educational project.

The optional `VITE_API_URL` setting in `.env.example` is only for an alternative development/test API.

## Routes

| Path        | Page             | Access                   |
| ----------- | ---------------- | ------------------------ |
| `/`         | HomePage         | Everyone                 |
| `/register` | RegistrationPage | Signed-out users         |
| `/login`    | LoginPage        | Signed-out users         |
| `/contacts` | ContactsPage     | Authenticated users only |
| `*`         | NotFoundPage     | Everyone                 |

Layout renders AppBar, Navigation, AuthNav or UserMenu. PrivateRoute and RestrictedRoute enforce navigation rules. Pages are lazy-loaded with Suspense.

## Redux structure

```text
src/redux/
  auth/
    actions.js
    operations.js
    selectors.js
    slice.js
  contacts/
    operations.js
    selectors.js
    slice.js
  filters/
    selectors.js
    slice.js
  store.js
```

- Auth: `register`, `login`, `logout`, `refreshUser` use Redux Toolkit's `createAsyncThunk`. Only the JWT token is persisted; Redux Persist's own metadata is also present. On startup, the token is verified via `GET /users/current` before a private page renders.
- Contacts: Axios GET, POST, PATCH and DELETE requests attach the current JWT Bearer token to each request. Contacts and filters are never persisted. Contacts and the filter are cleared on logout; late responses from an earlier session are disregarded.
- Filters: memoized `selectFilteredContacts` searches by name or phone number (including normalized digits).
- The shared Axios client uses the official GoIT endpoint. If the session expires on an authenticated HTTP request, the app clears the local session and redirects protected routes. If logout cannot be confirmed by the server, the app still clears the local data.

The Redux DevTools integration is disabled to avoid recording authentication credentials from action arguments. Token storage in localStorage follows the coursework requirement; this is an educational app, not a production authentication system.

## Forms and optional features

Formik and Yup validate registration, login, and contact forms. Every component and page has a matching CSS Module and default export.

- Create, edit, search and delete private contacts.
- Native accessible dialog for editing and confirming deletion, including Escape dismissal when not processing.
- Success messages via React Hot Toast.
- Responsive layout, loading indicators, error feedback, required route protection and direct-route refresh support.

## Verification

```bash
npm run format:check
npm run lint
npm test
npm run build
```

Tests use synthetic credentials and mocked API requests. They verify account isolation, login and registration, guards, session restoration, expired tokens, contact operations, request errors, and memoized selectors. Browser integration was tested with a local HTTP fixture; a separate live GoIT smoke test verified the API endpoints with a disposable fictional account, removed the test contact, and signed out.

## Vercel

Import the repository using the Vite preset. The output directory is `dist`. The included SPA rewrite supports direct routes and refreshes. No environment variables are required for the default GoIT backend.
