import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, MessageSquare, Pencil, Trash2, Send, X, Check } from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, estimateReadTime } from '../utils/format';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

const BlogDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [likeCount, setLikeCount] = useState(0);
  const [likedByMe, setLikedByMe] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });

  const [editingPost, setEditingPost] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [savingPost, setSavingPost] = useState(false);

  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  const loadPostData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [postRes, commentsRes, likesRes] = await Promise.all([
        api.get(`/posts/${id}`),
        api.get(`/posts/${id}/comments`),
        api.get(`/posts/${id}/likes`),
      ]);
      setPost(postRes.data.post);
      setEditTitle(postRes.data.post.title);
      setEditContent(postRes.data.post.content);
      setComments(commentsRes.data.comments || []);
      setLikeCount(likesRes.data.likeCount ?? 0);
      setLikedByMe(Boolean(likesRes.data.likedByMe));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load this blog post.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPostData();
  }, [loadPostData]);

  const isPostOwner = isAuthenticated && post && Number(user?.id) === Number(post.user_id);

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      setActionMessage({ type: 'info', text: 'Sign in or create an account to like stories.' });
      return;
    }

    try {
      setActionMessage({ type: '', text: '' });
      if (likedByMe) {
        await api.delete(`/posts/${id}/like`);
        setLikedByMe(false);
        setLikeCount((c) => Math.max(0, c - 1));
      } else {
        await api.post(`/posts/${id}/like`);
        setLikedByMe(true);
        setLikeCount((c) => c + 1);
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) {
      setActionMessage({ type: 'error', text: 'Title and content cannot be empty.' });
      return;
    }
    try {
      setSavingPost(true);
      await api.put(`/posts/${id}`, { title: editTitle.trim(), content: editContent.trim() });
      setPost((prev) => ({ ...prev, title: editTitle.trim(), content: editContent.trim() }));
      setEditingPost(false);
      setActionMessage({ type: 'success', text: 'Post updated successfully.' });
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post permanently? This also removes its comments and likes.')) {
      return;
    }
    try {
      await api.delete(`/posts/${id}`);
      navigate('/blogs');
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      setActionMessage({ type: 'error', text: 'Comment cannot be empty.' });
      return;
    }
    try {
      setSubmittingComment(true);
      setActionMessage({ type: '', text: '' });
      await api.post(`/posts/${id}/comments`, { comment: newComment.trim() });
      setNewComment('');
      const { data } = await api.get(`/posts/${id}/comments`);
      setComments(data.comments || []);
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editingCommentText.trim()) return;
    try {
      await api.patch(`/comments/${commentId}`, { content: editingCommentText.trim() });
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, content: editingCommentText.trim() } : c)),
      );
      setEditingCommentId(null);
      setEditingCommentText('');
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    }
  };

  if (loading) return <Spinner label="Loading story..." />;

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Alert type="error" message={error || 'Post not found.'} />
        <Link
          to="/blogs"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-on-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blog feed
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        to="/blogs"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink dark:text-on-dark-soft dark:hover:text-on-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to stories
      </Link>

      <Alert type={actionMessage.type} message={actionMessage.text} className="mb-6" />

      <div className="rounded-lg border border-hairline bg-canvas p-7 dark:border-surface-dark-elevated dark:bg-surface-dark-soft sm:p-10">
        {editingPost ? (
          <form onSubmit={handleUpdatePost} className="space-y-4">
            <h2 className="font-serif text-3xl text-ink dark:text-on-dark">Edit story</h2>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-md border border-hairline bg-canvas px-4 py-3 font-serif text-2xl text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
            <textarea
              rows={10}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full rounded-md border border-hairline bg-canvas px-4 py-3 text-sm leading-relaxed text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={savingPost}
                className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-on-primary disabled:opacity-60"
              >
                {savingPost ? 'Saving...' : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditingPost(false)}
                className="h-10 rounded-md border border-hairline px-5 text-sm font-medium text-ink dark:border-surface-dark-elevated dark:text-on-dark"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-card text-sm font-medium text-ink dark:bg-surface-dark-elevated dark:text-on-dark">
                  {post.username?.charAt(0).toUpperCase() || '?'}
                </span>
                <div>
                  <p className="text-sm font-medium text-ink dark:text-on-dark">{post.username}</p>
                  <p className="text-xs text-muted dark:text-on-dark-soft">
                    {formatDate(post.created_at)} · {estimateReadTime(post.content)}
                  </p>
                </div>
              </div>

              {isPostOwner && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPost(true)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-hairline px-3 text-xs font-medium text-ink hover:bg-surface-soft dark:border-surface-dark-elevated dark:text-on-dark"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleDeletePost}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-error/30 px-3 text-xs font-medium text-error hover:bg-error/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            <h1 className="mt-7 font-serif text-4xl leading-tight text-ink dark:text-on-dark sm:text-5xl">
              {post.title}
            </h1>

            <div className="editorial-prose mt-8 text-body dark:text-on-dark/90">
              {post.content}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-hairline pt-6 dark:border-surface-dark-elevated">
              <button
                type="button"
                onClick={handleToggleLike}
                className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                  likedByMe
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-hairline bg-surface-soft text-ink dark:border-surface-dark-elevated dark:bg-surface-dark-elevated dark:text-on-dark'
                }`}
              >
                <Heart className={`h-4 w-4 ${likedByMe ? 'fill-current' : ''}`} />
                {likeCount} {likeCount === 1 ? 'Like' : 'Likes'}
              </button>

              <span className="inline-flex h-9 items-center gap-2 rounded-full border border-hairline px-4 text-sm text-muted dark:border-surface-dark-elevated dark:text-on-dark-soft">
                <MessageSquare className="h-4 w-4" />
                {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Comments Section */}
      <section className="mt-10 rounded-lg border border-hairline bg-surface-card p-7 dark:border-surface-dark-elevated dark:bg-surface-dark-soft sm:p-8">
        <h2 className="font-serif text-2xl text-ink dark:text-on-dark">
          Comments ({comments.length})
        </h2>

        {isAuthenticated ? (
          <form onSubmit={handleAddComment} className="mt-5 space-y-3">
            <textarea
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a thoughtful comment..."
              className="w-full rounded-md border border-hairline bg-canvas px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark"
            />
            <button
              type="submit"
              disabled={submittingComment}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-on-primary disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submittingComment ? 'Posting...' : 'Post comment'}
            </button>
          </form>
        ) : (
          <div className="mt-5 rounded-md border border-hairline bg-canvas p-4 text-sm dark:border-surface-dark-elevated dark:bg-surface-dark">
            <p className="text-body dark:text-on-dark-soft">
              You are reading as a visitor.{' '}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>{' '}
              or{' '}
              <Link to="/signup" className="font-medium text-primary hover:underline">
                create an account
              </Link>{' '}
              to leave a comment.
            </p>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-muted dark:text-on-dark-soft">
              No comments yet. {isAuthenticated ? 'Be the first to share a thought.' : ''}
            </p>
          ) : (
            comments.map((comment) => {
              const isOwner = isAuthenticated && Number(user?.id) === Number(comment.user_id);
              const isEditing = editingCommentId === comment.id;

              return (
                <div
                  key={comment.id}
                  className="rounded-md border border-hairline bg-canvas p-4 dark:border-surface-dark-elevated dark:bg-surface-dark"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-card text-[11px] font-medium text-ink dark:bg-surface-dark-elevated dark:text-on-dark">
                        {comment.username?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <span className="text-sm font-medium text-ink dark:text-on-dark">
                        {comment.username}
                      </span>
                      <span className="text-xs text-muted-soft">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>

                    {isOwner && !isEditing && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(comment.id);
                            setEditingCommentText(comment.content);
                          }}
                          className="rounded-xs p-1.5 text-muted hover:text-ink dark:text-on-dark-soft dark:hover:text-on-dark"
                          aria-label="Edit comment"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="rounded-xs p-1.5 text-error hover:bg-error/10"
                          aria-label="Delete comment"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        rows={2}
                        value={editingCommentText}
                        onChange={(e) => setEditingCommentText(e.target.value)}
                        className="w-full rounded-md border border-hairline bg-canvas px-3 py-2 text-sm outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateComment(comment.id)}
                          className="inline-flex items-center gap-1 rounded-sm bg-primary px-3 py-1 text-xs font-medium text-on-primary"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCommentId(null)}
                          className="inline-flex items-center gap-1 rounded-sm border border-hairline px-3 py-1 text-xs font-medium dark:border-surface-dark-elevated"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-sm leading-relaxed text-body dark:text-on-dark-soft">
                      {comment.content}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </article>
  );
};

export default BlogDetailPage;
