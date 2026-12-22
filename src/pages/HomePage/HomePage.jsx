import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsLoggedIn } from '../../redux/auth/selectors.js';
import css from './HomePage.module.css';

export default function HomePage() {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  return (
    <main className={css.page}>
      <section className={css.hero}>
        <h1>Vibhu - Keep your contacts close.</h1>
        <p>
          Manage your personal phonebook in one convenient place. Add, search, update and organize
          contacts in your own account.
        </p>
        <div className={css.actions}>
          {isLoggedIn ? (
            <Link className={css.primary} to="/contacts">
              Open contacts
            </Link>
          ) : (
            <>
              <Link className={css.primary} to="/register">
                Create account
              </Link>
              <Link className={css.secondary} to="/login">
                Log in
              </Link>
            </>
          )}
        </div>
      </section>
      <section className={css.features} aria-label="Phonebook features">
        <div>
          <h2>Private collection</h2>
          <p>Your contacts are associated with your account.</p>
        </div>
        <div>
          <h2>Find people quickly</h2>
          <p>Search by name or phone number.</p>
        </div>
        <div>
          <h2>Stay in sync</h2>
          <p>Changes are saved to the server and restored when you return.</p>
        </div>
      </section>
    </main>
  );
}
