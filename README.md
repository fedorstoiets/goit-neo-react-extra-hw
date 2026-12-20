# React Homework — Extra Practice: Working with Users

**Neoversity | React | Private Phonebook**

This is the final extension of [Module 7](https://github.com/fedorstoiets/goit-neo-react-hw-module7). It replaces MockAPI with the official GoIT Connections API and introduces user registration, JWT authentication, session restoration and a private server-side contact collection.

## Submission links

- [GitHub repository](https://github.com/fedorstoiets/goit-neo-react-extra-hw)
- [Live application on Vercel](https://goit-neo-react-extra-hw-nu.vercel.app/)
- [Download repository ZIP](https://github.com/fedorstoiets/goit-neo-react-extra-hw/archive/refs/heads/main.zip)

## Features

- Register and sign in using an individual account.
- Restore the authenticated session after a refresh, including direct visits to `/contacts`.
- Access only the signed-in user's private collection.
- Create, edit and delete contacts using the remote API.
- Search by name (case-insensitive) or phone number (including normalized digits).
- Confirm deletion and edit contacts in accessible modal dialogs.
- Receive success notifications through React Hot Toast.
- See validated forms, loading states, empty states and recoverable request errors.
- Clear contacts, filters and session state on logout.
- Navigate through responsive public, restricted and private pages.

## Technology stack

| Technology                    | Purpose                                                     |
| ----------------------------- | ----------------------------------------------------------- |
| React and Vite                | Component-based UI, hooks and build tooling                 |
| Redux Toolkit and React Redux | Slices, asynchronous thunks, selectors and state management |
| Redux Persist                 | Persist the JWT token only                                  |
| React Router                  | Navigation, nested layout and route guards                  |
| Axios                         | Authenticated HTTP requests                                 |
| GoIT Connections API          | User sessions and private contact collection                |
| Formik and Yup                | Form handling and validation                                |
| React Hot Toast               | Operation success notifications                             |
| CSS Modules                   | Responsive component and page styling                       |
| ESLint and Prettier           | Code quality and consistent formatting                      |
| Vitest and Testing Library    | Automated verification                                      |
| GitHub Actions and Vercel     | Continuous integration and deployment                       |

## Backend and API

The application uses the [GoIT Connections API](https://connections-api.goit.global/docs/) at `https://connections-api.goit.global/`. No MockAPI endpoint or API key is needed.

| Redux operation | HTTP request         | Purpose                             |
| --------------- | -------------------- | ----------------------------------- |
| `register`      | POST /users/signup   | Create an account                   |
| `login`         | POST /users/login    | Authenticate an existing user       |
| `logout`        | POST /users/logout   | End the session                     |
| `refreshUser`   | GET /users/current   | Restore the user from a saved token |
| `fetchContacts` | GET /contacts        | Load the private collection         |
| `addContact`    | POST /contacts       | Create a contact                    |
| `updateContact` | PATCH /contacts/:id  | Edit a contact                      |
| `deleteContact` | DELETE /contacts/:id | Remove a contact                    |

The shared Axios client attaches the current JWT as a Bearer token for authenticated requests. Async operations use Redux Toolkit's `createAsyncThunk`, and their slices handle pending, fulfilled and rejected actions.

## Redux architecture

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

### Authentication

The auth slice contains the required user name, email, token, login status and refresh status, with additional loading and error states for request feedback.

- `auth/register`, `auth/login`, `auth/logout` and `auth/refresh` are the four required async action types.
- Redux Persist saves only the token (alongside Redux Persist's internal metadata) to local storage.
- On startup, App dispatches `refreshUser` and waits for the session check before displaying protected pages.
- PrivateRoute redirects unauthenticated users to login, while RestrictedRoute redirects authenticated users away from registration and login.
- An expired or invalid session clears local authentication and private data. If server logout cannot be confirmed, the app still clears local data.

### Contacts and filters

The contacts slice manages server-backed items, loading, errors and the active request ID. It resets contacts upon logout and session changes, and ignores stale responses from earlier sessions. The filters slice stores the search text; `selectFilteredContacts` uses `createSelector` to memoize search results.

Contacts, filters and passwords are not persisted. Redux DevTools integration is disabled to avoid recording credentials in action arguments. JWT storage in localStorage follows the coursework requirement; this educational app is not intended as a production authentication system. Use fictional contact information.

## Routes and layout

| Path        | Page             | Access                   |
| ----------- | ---------------- | ------------------------ |
| `/`         | HomePage         | Everyone                 |
| `/register` | RegistrationPage | Signed-out users         |
| `/login`    | LoginPage        | Signed-out users         |
| `/contacts` | ContactsPage     | Authenticated users only |
| `*`         | NotFoundPage     | Everyone                 |

Layout wraps all routes and renders AppBar with Navigation. Unauthenticated users see AuthNav; authenticated users see UserMenu and the logout action. Pages are lazy-loaded with Suspense.

## Project structure

```text
src/
  components/
    App/
    AppBar/
    AuthField/
    AuthNav/
    Contact/
    ContactDialog/
    ContactList/
    ContactsForm/
    Layout/
    LoginForm/
    Navigation/
    PrivateRoute/
    RegistrationForm/
    RestrictedRoute/
    SearchBox/
    UserMenu/
  pages/
    ContactsPage/
    HomePage/
    LoginPage/
    NotFoundPage/
    RegistrationPage/
  redux/
    auth/
    contacts/
    filters/
    store.js
  services/
    api.js
  index.css
  main.jsx
tests/
  App.test.jsx
  redux.test.js
.github/workflows/ci.yml
package.json
package-lock.json
vite.config.js
vercel.json
```

All components and pages use individual folders, matching JSX/CSS Module files and default exports. Formik and Yup validate registration, login and contact forms. The contact dialog supports keyboard dismissal when requests are not processing.

## Local development

Use Node.js 22.12+ (or a compatible newer version) and npm.

```bash
git clone https://github.com/fedorstoiets/goit-neo-react-extra-hw.git
cd goit-neo-react-extra-hw
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. Create an individual application account from the Register page, using fictional contact details for testing. The official API is configured by default. The optional `VITE_API_URL` in `.env.example` is only for an alternative development/test API.

## Verification

```bash
npm run format:check
npm run lint
npm test
npm run build
```

All four checks passed, including **24 automated tests**. Tests use synthetic credentials and mocked requests, covering registration and login, route guards, session restoration, session expiry, isolation across sessions, contact CRUD, request errors and memoized selectors. Earlier browser integration tests used a local HTTP fixture; a separate live GoIT API smoke test verified real API endpoints.

### Live production smoke test

Verified December 20, 2026 against the deployed Vercel application and the actual GoIT Connections API, using a newly registered fictional test account:

| Test                                                 | Result                 |
| ---------------------------------------------------- | ---------------------- |
| Direct visit to private route as guest               | Redirected to login    |
| Required-field registration and contact validation   | Passed                 |
| Registration                                         | HTTP 201               |
| Fetch new account's empty private collection         | HTTP 200               |
| Add contact                                          | HTTP 201               |
| Name and normalized-number search                    | Passed                 |
| Edit contact                                         | HTTP 200               |
| Restore session on direct route refresh              | HTTP 200               |
| Restore edited contact from backend                  | Passed                 |
| Restricted route when signed in                      | Redirected to contacts |
| Logout and subsequent login                          | HTTP 200               |
| Cancel delete and confirm delete                     | Passed                 |
| Delete contact and verify absence after refresh      | HTTP 200               |
| Final logout, token cleared, private route blocked   | Passed                 |
| Browser console warnings, errors and failed requests | None                   |

The fictional test contact was deleted and the test account signed out. No real contact details or account credentials are included in the repository. The test account itself was not deleted.

## Vercel deployment

Import the repository with the Vite framework preset. Use the root of the repository, `npm run build` and the `dist` output directory. No environment variables are necessary for the default API. The included `vercel.json` SPA rewrite supports direct navigation and refreshes on React Router routes.

## Homework acceptance checklist

- [x] Repository named `goit-neo-react-extra-hw`.
- [x] GitHub source and Vercel production links.
- [x] Vite project.
- [x] Matching JSX and CSS Module files for each component.
- [x] Matching JSX and CSS Module files for each page.
- [x] Default exports.
- [x] Clean and Prettier-formatted JavaScript.
- [x] Redux Toolkit.
- [x] CSS Modules.
- [x] No browser console errors or warnings during the live production smoke test.

All required authentication and routing features are implemented, including token persistence, session restoration and clearing contacts on logout. Optional enhancements include name/number search, modal confirmation, notifications and contact editing. Styling uses CSS Modules rather than the optional Material UI library.
