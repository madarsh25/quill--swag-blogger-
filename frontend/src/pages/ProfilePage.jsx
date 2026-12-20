import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenSquare, Trash2, Save } from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import PostCard from '../components/PostCard';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

const ProfilePage = () => {
  const { user, logout, updateUserState } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/users/profile');
      const prof = data.profile;
      setProfile(prof);
      setUsername(prof.username || '');
      setEmail(prof.email || '');

      const postsRes = await api.get(`/users/${prof.id}/posts`);
      setPosts(postsRes.data.posts || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load profile.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const payload = {};
    if (username.trim() && username.trim() !== profile.username) {
      payload.username = username.trim();
    }
    if (email.trim() && email.trim() !== profile.email) {
      payload.email = email.trim();
    }
    if (password) {
      if (password.length < 8) {
        setFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
        return;
      }
      payload.password = password;
    }

    if (Object.keys(payload).length === 0) {
      setFeedback({ type: 'info', text: 'No changes to save.' });
      return;
    }

    try {
      setSaving(true);
      await api.patch('/users/profile', payload);
      setProfile((prev) => ({
        ...prev,
        username: payload.username ?? prev.username,
        email: payload.email ?? prev.email,
      }));
      updateUserState({
        username: payload.username ?? user.username,
        email: payload.email ?? user.email,
      });
      setPassword('');
      setFeedback({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        'Are you sure you want to permanently delete your account? All your posts, comments, and likes will be removed.',
      )
    ) {
      return;
    }
    try {
      await api.delete('/users/profile');
      logout();
      navigate('/');
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  if (loading) return <Spinner label="Loading profile..." />;

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <Alert type="error" message={error} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-6 rounded-lg border border-hairline bg-surface-card p-8 dark:border-surface-dark-elevated dark:bg-surface-dark-soft sm:flex-row sm:items-center sm:p-10">
        <div className="flex items-center gap-5">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-dark font-serif text-2xl text-on-dark dark:bg-primary">
            {profile?.username?.charAt(0).toUpperCase() || '?'}
          </span>
          <div>
            <h1 className="font-serif text-4xl text-ink dark:text-on-dark">
              {profile?.username}
            </h1>
            <p className="mt-1 text-sm text-body dark:text-on-dark-soft">{profile?.email}</p>
            <p className="mt-1 text-xs text-muted dark:text-on-dark-soft">
              Joined {formatDate(profile?.created_at)} · {posts.length}{' '}
              {posts.length === 1 ? 'post' : 'posts'} published
            </p>
          </div>
        </div>

        <Link
          to="/create"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-on-primary active:bg-primary-active"
        >
          <PenSquare className="h-4 w-4" />
          Write a story
        </Link>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Account Settings */}
        <div className="rounded-lg border border-hairline bg-canvas p-7 dark:border-surface-dark-elevated dark:bg-surface-dark-soft lg:col-span-1">
          <h2 className="font-serif text-2xl text-ink dark:text-on-dark">Account settings</h2>

          <Alert type={feedback.type} message={feedback.text} className="mt-4" />

          <form onSubmit={handleUpdate} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-body-strong dark:text-on-dark">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-body-strong dark:text-on-dark">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-body-strong dark:text-on-dark">
                New password (optional)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-on-primary disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>

          <div className="mt-6 border-t border-hairline pt-5 dark:border-surface-dark-elevated">
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-error/30 text-sm font-medium text-error hover:bg-error/10"
            >
              <Trash2 className="h-4 w-4" />
              Delete account
            </button>
          </div>
        </div>

        {/* Published Posts */}
        <div className="lg:col-span-2">
          <h2 className="mb-5 font-serif text-3xl text-ink dark:text-on-dark">
            Your published posts
          </h2>

          {posts.length === 0 ? (
            <div className="rounded-lg border border-hairline bg-surface-card p-12 text-center dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
              <p className="font-serif text-2xl text-ink dark:text-on-dark">No posts yet</p>
              <p className="mt-2 text-sm text-body dark:text-on-dark-soft">
                Publish your first story to see it here.
              </p>
              <Link
                to="/create"
                className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-on-primary"
              >
                Write a story
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {posts.map((post) => (
                <PostCard key={post.post_id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
