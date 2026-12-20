import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-auto bg-surface-dark py-16 text-on-dark-soft">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 text-on-dark">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="text-primary"
              >
                <line x1="12" y1="3" x2="12" y2="21" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
                <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
              </svg>
              <span className="font-serif text-xl font-medium text-on-dark">Quill</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-on-dark-soft">
              A quiet, literary space for thoughtful writing and open reading.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-medium uppercase tracking-widest text-on-dark">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/blogs" className="hover:text-on-dark">
                  Explore Blogs
                </Link>
              </li>
              <li>
                <Link to="/create" className="hover:text-on-dark">
                  Write a Story
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-medium uppercase tracking-widest text-on-dark">
              Account
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="hover:text-on-dark">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-on-dark">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-on-dark">
                  Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-surface-dark-elevated pt-6 text-xs text-muted-soft">
          © {new Date().getFullYear()} Quill. Crafted for readers and writers.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
