import { Link } from 'react-router-dom';
import css from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <main className={css.page}>
      <h1>Page not found</h1>
      <Link to="/">Return home</Link>
    </main>
  );
}
