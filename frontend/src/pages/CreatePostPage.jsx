import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import Alert from '../components/Alert';

const CreatePostPage = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !content.trim()) {
      setError('Both title and content are required.');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post('/posts', {
        title: title.trim(),
        content: content.trim(),
      });
      setSuccess('Post published! Redirecting...');
      const newPostId = data.post?.post_id;
      setTimeout(() => {
        navigate(newPostId ? `/blogs/${newPostId}` : '/blogs');
      }, 700);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish post.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-hairline bg-surface-card p-8 dark:border-surface-dark-elevated dark:bg-surface-dark-soft sm:p-10">
        <p className="text-xs font-medium uppercase tracking-[1.5px] text-primary">New draft</p>
        <h1 className="mt-2 font-serif text-4xl text-ink dark:text-on-dark">Write a story</h1>
        <p className="mt-2 text-sm text-muted dark:text-on-dark-soft">
          Your author profile is attached automatically when you publish.
        </p>

        <Alert type="error" message={error} className="mt-6" />
        <Alert type="success" message={success} className="mt-6" />

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <div>
            <label
              htmlFor="post-title"
              className="mb-1.5 block text-xs font-medium text-body-strong dark:text-on-dark"
            >
              Title
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A clear, memorable headline"
              className="w-full rounded-md border border-hairline bg-canvas px-4 py-3 font-serif text-xl text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
          </div>

          <div>
            <label
              htmlFor="post-content"
              className="mb-1.5 block text-xs font-medium text-body-strong dark:text-on-dark"
            >
              Content
            </label>
            <textarea
              id="post-content"
              rows={14}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Begin writing here..."
              className="w-full rounded-md border border-hairline bg-canvas px-4 py-3 text-sm leading-relaxed text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="h-10 rounded-md bg-primary px-6 text-sm font-medium text-on-primary transition-colors active:bg-primary-active disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Publish'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/blogs')}
              className="h-10 rounded-md border border-hairline bg-canvas px-6 text-sm font-medium text-ink dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostPage;
