import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectLoading } from '../../redux/contacts/selectors.js';
import { selectAuthLoading } from '../../redux/auth/selectors.js';
import ContactDialog from '../ContactDialog/ContactDialog.jsx';
import css from './Contact.module.css';

export default function Contact({ contact }) {
  const { name, number } = contact;
  const [mode, setMode] = useState(null);
  const loading = useSelector(selectLoading);
  const authLoading = useSelector(selectAuthLoading);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0].toUpperCase())
    .join('');

  return (
    <article className={css.card}>
      <div className={css.avatar} aria-hidden="true">
        {initials}
      </div>
      <div className={css.details}>
        <p className={css.name}>{name}</p>
        <p className={css.number}>{number}</p>
      </div>
      <div className={css.actions}>
        <button
          type="button"
          className={css.edit}
          disabled={loading || authLoading}
          onClick={() => setMode('edit')}
          aria-label={`Edit ${name}`}
        >
          Edit
        </button>
        <button
          type="button"
          className={css.delete}
          disabled={loading || authLoading}
          onClick={() => setMode('delete')}
          aria-label={`Delete ${name}`}
        >
          Delete
        </button>
      </div>
      {mode && <ContactDialog contact={contact} mode={mode} onClose={() => setMode(null)} />}
    </article>
  );
}
