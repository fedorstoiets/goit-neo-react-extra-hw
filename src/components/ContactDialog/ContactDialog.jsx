import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import AuthField from '../AuthField/AuthField.jsx';
import { deleteContact, updateContact } from '../../redux/contacts/operations.js';
import { selectLoading, selectError } from '../../redux/contacts/selectors.js';
import { selectAuthLoading } from '../../redux/auth/selectors.js';
import css from './ContactDialog.module.css';

const schema = Yup.object({
  name: Yup.string()
    .trim()
    .min(3, 'Use at least 3 characters')
    .max(50, 'Use at most 50 characters')
    .required('Name is required'),
  number: Yup.string()
    .trim()
    .min(3, 'Use at least 3 characters')
    .max(50, 'Use at most 50 characters')
    .required('Number is required'),
});

export default function ContactDialog({ contact, mode, onClose }) {
  const dispatch = useDispatch();
  const pending = useSelector(selectLoading);
  const authLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectError);
  const loading = pending || authLoading;
  const editing = mode === 'edit';
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function confirmDelete() {
    const result = await dispatch(deleteContact(contact.id));
    if (deleteContact.fulfilled.match(result)) {
      toast.success('Contact deleted');
      onClose();
    }
  }

  async function saveContact(values) {
    const result = await dispatch(
      updateContact({
        id: contact.id,
        name: values.name.trim(),
        number: values.number.trim(),
      }),
    );
    if (updateContact.fulfilled.match(result)) {
      toast.success('Contact updated');
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={css.dialog}
      aria-label={editing ? 'Edit contact' : 'Delete contact'}
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget || loading) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <h2>{editing ? 'Edit contact' : 'Delete contact?'}</h2>
      {!editing && <p>Remove {contact.name} from your phonebook?</p>}
      {error && (
        <p className={css.error} role="alert">
          {error}
        </p>
      )}
      {editing ? (
        <Formik
          initialValues={{ name: contact.name, number: contact.number }}
          validationSchema={schema}
          onSubmit={saveContact}
        >
          {({ isSubmitting }) => (
            <Form className={css.form} noValidate>
              <AuthField name="name" label="Name" autoComplete="name" disabled={isSubmitting} />
              <AuthField
                name="number"
                label="Number"
                type="tel"
                autoComplete="tel"
                disabled={isSubmitting}
              />
              <div className={css.actions}>
                <button type="button" disabled={loading} onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className={css.primary} disabled={loading || isSubmitting}>
                  Save changes
                </button>
              </div>
            </Form>
          )}
        </Formik>
      ) : (
        <div className={css.actions}>
          <button type="button" disabled={loading} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className={css.danger} disabled={loading} onClick={confirmDelete}>
            Confirm delete
          </button>
        </div>
      )}
    </dialog>
  );
}
