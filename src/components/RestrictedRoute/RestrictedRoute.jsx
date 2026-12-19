import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { selectIsLoggedIn, selectIsRefreshing, selectToken } from '../../redux/auth/selectors.js';
import css from './RestrictedRoute.module.css';

export default function RestrictedRoute({ component, redirectTo }) {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const isRefreshing = useSelector(selectIsRefreshing);
  const token = useSelector(selectToken);
  if (isRefreshing || (token && !isLoggedIn)) {
    return (
      <p className={css.loading} role="status">
        Checking session…
      </p>
    );
  }
  return isLoggedIn ? <Navigate to={redirectTo} replace /> : component;
}
