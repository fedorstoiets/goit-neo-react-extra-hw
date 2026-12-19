import { lazy, Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { refreshUser } from '../../redux/auth/operations.js';
import { selectIsLoggedIn, selectIsRefreshing, selectToken } from '../../redux/auth/selectors.js';
import Layout from '../Layout/Layout.jsx';
import PrivateRoute from '../PrivateRoute/PrivateRoute.jsx';
import RestrictedRoute from '../RestrictedRoute/RestrictedRoute.jsx';
import css from './App.module.css';

const HomePage = lazy(() => import('../../pages/HomePage/HomePage.jsx'));

const RegistrationPage = lazy(() => import('../../pages/RegistrationPage/RegistrationPage.jsx'));

const LoginPage = lazy(() => import('../../pages/LoginPage/LoginPage.jsx'));

const ContactsPage = lazy(() => import('../../pages/ContactsPage/ContactsPage.jsx'));

const NotFoundPage = lazy(() => import('../../pages/NotFoundPage/NotFoundPage.jsx'));

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const isRefreshing = useSelector(selectIsRefreshing);

  useEffect(() => {
    dispatch(refreshUser());
  }, [dispatch]);

  if (isRefreshing || (token && !isLoggedIn)) {
    return (
      <div className={css.loading} role="status">
        Restoring your session…
      </div>
    );
  }

  return (
    <>
      <Suspense
        fallback={
          <div className={css.loading} role="status">
            Loading page…
          </div>
        }
      >
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route
              path="register"
              element={<RestrictedRoute component={<RegistrationPage />} redirectTo="/contacts" />}
            />
            <Route
              path="login"
              element={<RestrictedRoute component={<LoginPage />} redirectTo="/contacts" />}
            />
            <Route
              path="contacts"
              element={<PrivateRoute component={<ContactsPage />} redirectTo="/login" />}
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster position="bottom-right" toastOptions={{ duration: 2500 }} />
    </>
  );
}
