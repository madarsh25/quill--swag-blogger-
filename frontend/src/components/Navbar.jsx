import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Moon, Sun, Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const QuillMark = () => (
  <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden">
    <img
      src="/quill-logo.png"
      alt="Quill logo"
      className="h-full w-full scale-[1.5] object-contain"
    />
  </span>
);

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-ink dark:text-on-dark"
        : "text-muted hover:text-ink dark:text-on-dark-soft dark:hover:text-on-dark"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-sm dark:border-surface-dark-elevated dark:bg-surface-dark/95">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-ink dark:text-on-dark"
          onClick={() => setMenuOpen(false)}
        >
          <QuillMark />
          <span className="font-serif text-2xl font-medium tracking-tight">
            Quill
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
          <NavLink to="/blogs" className={navLinkClass}>
            Blogs
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/create" className={navLinkClass}>
                Write
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                {user?.username || "Profile"}
              </NavLink>
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:bg-surface-soft dark:border-surface-dark-elevated dark:text-on-dark dark:hover:bg-surface-dark-elevated"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-hairline bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-soft dark:border-surface-dark-elevated dark:bg-surface-dark-elevated dark:text-on-dark"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-sm font-medium text-ink transition-colors hover:text-primary dark:text-on-dark"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-on-primary transition-colors active:bg-primary-active"
              >
                Get started
              </Link>
            </div>
          )}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink dark:border-surface-dark-elevated dark:text-on-dark"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink dark:border-surface-dark-elevated dark:text-on-dark"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-hairline bg-canvas px-4 py-5 dark:border-surface-dark-elevated dark:bg-surface-dark md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink
              to="/explore"
              className={navLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              Explore (For You)
            </NavLink>
            <NavLink
              to="/blogs"
              className={navLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              Community Blogs
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/create"
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Write a Story
                </NavLink>
                <NavLink
                  to="/profile"
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Profile ({user?.username})
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 h-10 w-full rounded-md border border-hairline text-sm font-medium text-ink dark:border-surface-dark-elevated dark:text-on-dark"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 items-center justify-center rounded-md border border-hairline text-sm font-medium text-ink dark:border-surface-dark-elevated dark:text-on-dark"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 items-center justify-center rounded-md bg-primary text-sm font-medium text-on-primary"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
