import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/api';
import Alert from '../components/Alert';

const LoginPage = () => {
  const { login, isAuthenticated, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/blogs', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    clearSessionExpiredMessage();

    if (!identifier.trim() || !password) {
      setError('Please enter your username/email and password.');
      return;
    }

    try {
      setSubmitting(true);
      await login(identifier.trim(), password);
      navigate('/blogs');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-16">
      <div className="w-full rounded-lg border border-hairline bg-surface-card p-8 dark:border-surface-dark-elevated dark:bg-surface-dark-soft sm:p-10">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center overflow-hidden">
            <img
              src="/quill-logo.png"
              alt="Quill logo"
              className="h-full w-full scale-[1.45] object-contain"
            />
          </div>
          <h1 className="font-serif text-4xl text-ink dark:text-on-dark">Sign in</h1>
          <p className="mt-2 text-sm text-muted dark:text-on-dark-soft">
            Enter your username or email to continue.
          </p>
        </div>

        <Alert type="info" message={sessionExpiredMessage} className="mt-6" />
        <Alert type="error" message={error} className="mt-4" />

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label
              htmlFor="identifier"
              className="mb-1.5 block text-xs font-medium text-body-strong dark:text-on-dark"
            >
              Username or Email
            </label>
            <input
              id="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="alex or alex@example.com"
              className="h-10 w-full rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-medium text-body-strong dark:text-on-dark"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-10 w-full rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-md bg-primary text-sm font-medium text-on-primary transition-colors active:bg-primary-active disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted dark:text-on-dark-soft">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </p>
        <p className="mt-3 text-center text-xs">
          <Link to="/blogs" className="text-muted hover:underline dark:text-on-dark-soft">
            Continue exploring as visitor
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
