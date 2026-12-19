import { NavLink } from 'react-router-dom';
import css from './AuthNav.module.css';

const linkClass = ({ isActive }) => (isActive ? `${css.link} ${css.active}` : css.link);

export default function AuthNav() {
  return (
    <nav className={css.nav} aria-label="Account navigation">
      <NavLink className={linkClass} to="/register">
        Register
      </NavLink>
      <NavLink className={linkClass} to="/login">
        Log in
      </NavLink>
    </nav>
  );
}
