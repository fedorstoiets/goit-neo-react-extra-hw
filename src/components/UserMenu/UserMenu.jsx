import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/auth/operations.js';
import { selectUser, selectAuthLoading } from '../../redux/auth/selectors.js';
import css from './UserMenu.module.css';

export default function UserMenu() {
  const dispatch = useDispatch();
  const { name } = useSelector(selectUser);
  const loading = useSelector(selectAuthLoading);
  return (
    <div className={css.menu}>
      <span className={css.name}>Hello, {name}</span>
      <button type="button" disabled={loading} onClick={() => dispatch(logout())}>
        {loading ? 'Signing out…' : 'Log out'}
      </button>
    </div>
  );
}
