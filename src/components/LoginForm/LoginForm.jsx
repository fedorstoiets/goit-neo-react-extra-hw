import { Formik, Form } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from 'yup';
import { login } from '../../redux/auth/operations.js';
import { selectAuthLoading, selectAuthError } from '../../redux/auth/selectors.js';
import AuthField from '../AuthField/AuthField.jsx';
import css from './LoginForm.module.css';

const schema = Yup.object({
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

export default function LoginForm() {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  return (
    <Formik
      initialValues={{ email: '', password: '' }}
      validationSchema={schema}
      onSubmit={async (values) => {
        await dispatch(login({ email: values.email.trim(), password: values.password }));
      }}
    >
      {({ isSubmitting }) => (
        <Form className={css.form} noValidate>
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
            autoComplete="current-password"
            disabled={isSubmitting}
          />
          {error && (
            <p className={css.error} role="alert">
              {error}
            </p>
          )}
          <button className={css.submit} type="submit" disabled={loading || isSubmitting}>
            {loading ? 'Please wait…' : 'Log in'}
          </button>
        </Form>
      )}
    </Formik>
  );
}
