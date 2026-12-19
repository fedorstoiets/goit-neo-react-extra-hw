import { Link } from 'react-router-dom';
import LoginForm from '../../components/LoginForm/LoginForm.jsx';
import css from './LoginPage.module.css';

export default function LoginPage() {
  return (
    <main className={css.page}>
      <section className={css.panel}>
        <h1>Welcome back</h1>
        <LoginForm />
        <p>
          New to Phonebook? <Link to="/register">Create account</Link>
        </p>
      </section>
    </main>
  );
}
