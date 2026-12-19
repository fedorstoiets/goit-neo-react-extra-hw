import { Link } from 'react-router-dom';
import RegistrationForm from '../../components/RegistrationForm/RegistrationForm.jsx';
import css from './RegistrationPage.module.css';

export default function RegistrationPage() {
  return (
    <main className={css.page}>
      <section className={css.panel}>
        <h1>Create your account</h1>
        <RegistrationForm />
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
