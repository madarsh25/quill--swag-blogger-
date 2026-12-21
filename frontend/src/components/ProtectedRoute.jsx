import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, message }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="rounded-lg border border-hairline bg-surface-card p-10 dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden">
            <img
              src="/quill-logo.png"
              alt="Quill logo"
              className="h-full w-full scale-[1.45] object-contain"
            />
          </div>
          <h2 className="font-serif text-3xl text-ink dark:text-on-dark">
            Sign in required
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-body dark:text-on-dark-soft">
            {message ||
              'You are browsing as a visitor. Sign in or create an account to use this feature.'}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/login"
              className="flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-on-primary active:bg-primary-active"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="flex h-10 items-center justify-center rounded-md border border-hairline bg-canvas px-6 text-sm font-medium text-ink dark:border-surface-dark-elevated dark:bg-surface-dark-elevated dark:text-on-dark"
            >
              Create account
            </Link>
          </div>
          <Link
            to="/blogs"
            className="mt-6 inline-block text-xs font-medium text-primary hover:underline"
          >
            Continue exploring as visitor
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
