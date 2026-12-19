import { Formik, Form } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from 'yup';
import { register } from '../../redux/auth/operations.js';
import { selectAuthLoading, selectAuthError } from '../../redux/auth/selectors.js';
import AuthField from '../AuthField/AuthField.jsx';
import css from './RegistrationForm.module.css';

const schema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(50)
    .required('Name is required'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: Yup.string().min(7, 'Use at least 7 characters').required('Password is required'),
});

export default function RegistrationForm() {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  return (
    <Formik
      initialValues={{ name: '', email: '', password: '' }}
      validationSchema={schema}
      onSubmit={async (values) => {
        await dispatch(
          register({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
          }),
        );
      }}
    >
      {({ isSubmitting }) => (
        <Form className={css.form} noValidate>
          <AuthField name="name" label="Name" autoComplete="name" disabled={isSubmitting} />
          <AuthField
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            disabled={isSubmitting}
          />
          <AuthField
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            disabled={isSubmitting}
          />
          {error && (
            <p className={css.error} role="alert">
              {error}
            </p>
          )}
          <button className={css.submit} type="submit" disabled={loading || isSubmitting}>
            {loading ? 'Please wait…' : 'Create account'}
          </button>
        </Form>
      )}
    </Formik>
  );
}
