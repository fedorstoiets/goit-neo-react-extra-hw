import { selectAuthLoading } from '../../redux/auth/selectors.js';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContacts } from '../../redux/contacts/operations.js';
import ContactsForm from '../../components/ContactsForm/ContactsForm.jsx';
import ContactList from '../../components/ContactList/ContactList.jsx';
import SearchBox from '../../components/SearchBox/SearchBox.jsx';
import {
  selectContacts,
  selectFilteredContacts,
  selectLoading,
  selectError,
} from '../../redux/contacts/selectors.js';
import css from './ContactsPage.module.css';

export default function ContactsPage() {
  const dispatch = useDispatch();
  const contacts = useSelector(selectContacts);
  const visibleContacts = useSelector(selectFilteredContacts);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const authLoading = useSelector(selectAuthLoading);

  useEffect(() => {
    dispatch(fetchContacts());
  }, [dispatch]);

  return (
    <main className={css.page}>
      <header className={css.header}>
        <h1>Phonebook</h1>
      </header>

      <div className={css.layout}>
        <ContactsForm />
        <section className={css.contacts} aria-labelledby="contacts-title">
          <div className={css.sectionHeader}>
            <h2 id="contacts-title">Contacts</h2>
            <span className={css.count} role="status">
              {visibleContacts.length} of {contacts.length}
            </span>
          </div>
          <SearchBox />
          {loading && (
            <p className={css.requestStatus} role="status">
              Updating contacts…
            </p>
          )}
          {error && (
            <div className={css.requestError}>
              <p role="alert">Unable to update contacts: {error}</p>
              <button
                type="button"
                onClick={() => dispatch(fetchContacts())}
                disabled={loading || authLoading}
              >
                Refresh contacts
              </button>
            </div>
          )}
          <ContactList />
        </section>
      </div>
    </main>
  );
}
