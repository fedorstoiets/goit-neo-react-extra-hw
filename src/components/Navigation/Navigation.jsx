import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsLoggedIn } from '../../redux/auth/selectors.js';
import css from './Navigation.module.css';

const linkClass = ({ isActive }) => (isActive ? `${css.link} ${css.active}` : css.link);

export default function Navigation() {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  return (
    <nav className={css.nav} aria-label="Main navigation">
      <NavLink className={linkClass} to="/" end>
        Home
      </NavLink>
      {isLoggedIn && (
        <NavLink className={linkClass} to="/contacts">
          Contacts
        </NavLink>
      )}
    </nav>
  );
}
