import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyPosts, deletePost } from '../services/foodService';
import { getRequestsForFood, updateRequestStatus } from '../services/requestService';
import { LoadingSpinner, EmptyState, StatusBadge } from '../components/ui';
import {
  Plus, Edit2, Trash2, ChevronDown, ChevronUp, Leaf, Drumstick,
  MapPin, Clock, Package, Users, Check, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const MyPostsPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [requests, setRequests] = useState({});
  const [loadingRequests, setLoadingRequests] = useState({});
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const { data } = await getMyPosts();
      setPosts(data.posts || []);
    } catch {
      toast.error('Could not load your posts.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRequests = async (postId) => {
    if (expandedId === postId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(postId);
    if (requests[postId]) return; // already loaded

    setLoadingRequests((prev) => ({ ...prev, [postId]: true }));
    try {
      const { data } = await getRequestsForFood(postId);
      setRequests((prev) => ({ ...prev, [postId]: data.requests }));
    } catch {
      toast.error('Could not load requests.');
    } finally {
      setLoadingRequests((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleStatusUpdate = async (requestId, status, postId) => {
    try {
      await updateRequestStatus(requestId, status);
      // Refresh requests for this post
      const { data } = await getRequestsForFood(postId);
      setRequests((prev) => ({ ...prev, [postId]: data.requests }));
      toast.success(status === 'accepted' ? 'Request accepted! ✅' : 'Request rejected.');
    } catch {
      toast.error('Could not update request.');
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this food post? This cannot be undone.')) return;
    setDeletingId(postId);
    try {
      await deletePost(postId);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      toast.success('Post deleted.');
    } catch {
      toast.error('Could not delete post.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <LoadingSpinner text="Loading your posts…" />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">My Food Posts 🍱</h1>
          <p className="text-muted mt-1 text-sm">Manage your donations and view requests.</p>
        </div>
        <Link to="/donate" className="btn-primary text-sm">
          <Plus size={16} /> New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          emoji="🍱"
          title="No food posts yet"
          subtitle="Start sharing your extra food with the community. It only takes 2 minutes!"
          actionLabel="Post Your First Food"
          onAction={() => (window.location.href = '/donate')}
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const isExpired = new Date(post.availableTill) < new Date();
            const expanded = expandedId === post._id;
            const postRequests = requests[post._id] || [];
            const pendingCount = postRequests.filter((r) => r.status === 'pending').length;

            return (
              <div key={post._id} className="card overflow-hidden">
                {/* Post row */}
                <div className="p-4 sm:p-5 flex gap-4 items-start">
                  {/* Thumbnail */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-3xl">
                    {post.imageUrl ? (
                      <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                    ) : (
                      post.isVeg ? '🥗' : '🍗'
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-2 items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-dark text-base leading-snug truncate max-w-xs">
                          {post.title}
                        </h3>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-xs text-muted">
                          <span className="flex items-center gap-1">
                            {post.isVeg ? <Leaf size={11} className="text-green-500" /> : <Drumstick size={11} className="text-orange-500" />}
                            {post.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                          <span className="flex items-center gap-1"><Package size={11} /> {post.quantity}</span>
                          <span className="flex items-center gap-1"><MapPin size={11} /> {post.location}</span>
                          <span className="flex items-center gap-1">
                            <Clock size={11} />
                            {isExpired ? (
                              <span className="text-red-400 font-medium">Expired</span>
                            ) : (
                              formatDate(post.availableTill)
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Status badge */}
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        post.status === 'active' && !isExpired
                          ? 'bg-green-50 text-green-600'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {isExpired ? 'Expired' : post.status === 'active' ? 'Live' : 'Inactive'}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        onClick={() => toggleRequests(post._id)}
                        className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
                      >
                        <Users size={13} />
                        {expanded ? 'Hide' : 'View'} Requests
                        {pendingCount > 0 && !expanded && (
                          <span className="ml-1 bg-accent text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                            {pendingCount}
                          </span>
                        )}
                        {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                      <Link
                        to={`/food/${post._id}/edit`}
                        className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1"
                      >
                        <Edit2 size={13} /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(post._id)}
                        disabled={deletingId === post._id}
                        className="btn-danger text-xs px-3 py-1.5 flex items-center gap-1 disabled:opacity-60"
                      >
                        <Trash2 size={13} />
                        {deletingId === post._id ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Requests panel */}
                {expanded && (
                  <div className="border-t border-gray-100 bg-app-bg px-4 sm:px-5 py-4">
                    {loadingRequests[post._id] ? (
                      <p className="text-sm text-muted py-4 text-center">Loading requests…</p>
                    ) : postRequests.length === 0 ? (
                      <div className="text-center py-6">
                        <span className="text-3xl">📬</span>
                        <p className="text-sm text-muted mt-2">No requests yet. Share your post to get more reach!</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                          {postRequests.length} Request{postRequests.length !== 1 ? 's' : ''}
                        </p>
                        {postRequests.map((req) => (
                          <div key={req._id} className="bg-white rounded-xl p-3 sm:p-4 flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent/40 to-primary/40 flex items-center justify-center text-dark text-sm font-bold flex-shrink-0">
                                {req.receiver?.name?.charAt(0)?.toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-dark">{req.receiver?.name}</p>
                                <p className="text-xs text-muted">{req.receiver?.email}</p>
                                {req.receiver?.phone && (
                                  <p className="text-xs text-primary mt-0.5">📞 {req.receiver.phone}</p>
                                )}
                                {req.message && (
                                  <p className="text-xs text-dark-2 mt-1 italic bg-app-bg rounded-lg px-2 py-1">
                                    "{req.message}"
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex-shrink-0 flex items-center gap-2">
                              {req.status === 'pending' ? (
                                <>
                                  <button
                                    onClick={() => handleStatusUpdate(req._id, 'accepted', post._id)}
                                    className="w-8 h-8 rounded-full bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center transition-colors"
                                    title="Accept"
                                  >
                                    <Check size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleStatusUpdate(req._id, 'rejected', post._id)}
                                    className="w-8 h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
                                    title="Reject"
                                  >
                                    <X size={15} />
                                  </button>
                                </>
                              ) : (
                                <StatusBadge status={req.status} />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyPostsPage;
