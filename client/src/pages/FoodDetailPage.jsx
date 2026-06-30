import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getFoodPost } from '../services/foodService';
import { createRequest } from '../services/requestService';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/ui';
import {
  MapPin, Clock, Package, Leaf, Drumstick, Phone, ArrowLeft, Calendar, User
} from 'lucide-react';
import toast from 'react-hot-toast';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

const FoodDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [requested, setRequested] = useState(false);
  const [msgModal, setMsgModal] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getFoodPost(id);
        setPost(data.post);
      } catch {
        toast.error('Post not found.');
        navigate('/browse');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleRequest = async () => {
    if (!user) {
      toast('Please log in to request food.', { icon: '🔒' });
      navigate('/login');
      return;
    }
    setRequesting(true);
    try {
      await createRequest({ foodId: id, message });
      setRequested(true);
      setMsgModal(false);
      toast.success('Request sent! The donor will review it. 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send request.');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading food details…" />;
  if (!post) return null;

  const isExpired = new Date(post.availableTill) < new Date();
  const isOwnPost = user?._id === post.donor?._id;
  const canRequest = user?.role === 'receiver' && !isOwnPost && !isExpired;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="btn-ghost mb-6 text-sm pl-2"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Image */}
        <div className="rounded-3xl overflow-hidden h-72 md:h-auto bg-gradient-to-br from-secondary to-primary flex items-center justify-center">
          {post.imageUrl ? (
            <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[100px]">{post.isVeg ? '🥗' : '🍗'}</span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4">
          {/* Badges */}
          <div className="flex gap-2 flex-wrap">
            {post.isVeg ? (
              <span className="badge-veg"><Leaf size={12} /> Veg</span>
            ) : (
              <span className="badge-nonveg"><Drumstick size={12} /> Non-Veg</span>
            )}
            {isExpired && (
              <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-500">
                Expired
              </span>
            )}
            {post.status === 'inactive' && (
              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
                Inactive
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-dark leading-snug">{post.title}</h1>
          <p className="text-dark-2 text-sm leading-relaxed">{post.description}</p>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3 mt-1">
            {[
              { icon: <Package size={15} className="text-muted" />, label: 'Quantity', value: post.quantity },
              { icon: <MapPin size={15} className="text-muted" />, label: 'Location', value: post.location },
              {
                icon: <Clock size={15} className="text-muted" />,
                label: 'Available Till',
                value: formatDate(post.availableTill),
              },
              {
                icon: <Calendar size={15} className="text-muted" />,
                label: 'Posted On',
                value: formatDate(post.createdAt),
              },
            ].map(({ icon, label, value }) => (
              <div key={label} className="bg-app-bg rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
                  {icon} {label}
                </div>
                <p className="text-sm font-semibold text-dark leading-snug">{value}</p>
              </div>
            ))}
          </div>

          {/* Donor info */}
          <div className="card p-4 flex items-center gap-3 mt-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-dark text-sm font-bold">
              {post.donor?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div>
              <p className="text-xs text-muted">Shared by</p>
              <p className="font-semibold text-dark text-sm">{post.donor?.name}</p>
              {post.donor?.phone && (
                <a
                  href={`tel:${post.donor.phone}`}
                  className="text-xs text-primary flex items-center gap-1 mt-0.5 hover:underline"
                >
                  <Phone size={11} /> {post.donor.phone}
                </a>
              )}
            </div>
          </div>

          {/* CTA */}
          {canRequest && !requested && (
            <button
              onClick={() => setMsgModal(true)}
              className="btn-primary w-full py-3 text-base mt-1"
            >
              Request This Food 🙏
            </button>
          )}
          {requested && (
            <div className="bg-green-50 text-green-600 text-center rounded-2xl py-3 text-sm font-semibold">
              ✅ Request sent! The donor will review it.
            </div>
          )}
          {!user && (
            <Link to="/login" className="btn-outline w-full py-3 text-center text-base mt-1">
              Log in to Request
            </Link>
          )}
          {isOwnPost && (
            <Link to={`/food/${id}/edit`} className="btn-secondary w-full py-3 text-center text-base mt-1">
              Edit This Post ✏️
            </Link>
          )}
        </div>
      </div>

      {/* Request message modal */}
      {msgModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setMsgModal(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-md animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-dark mb-1">Send a Request</h2>
            <p className="text-muted text-sm mb-4">Add an optional message for the donor.</p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! I'd love to pick this up. I'll be there by 6pm."
              rows={3}
              className="input-field resize-none mb-4"
              maxLength={300}
            />
            <div className="flex gap-3">
              <button onClick={() => setMsgModal(false)} className="btn-ghost flex-1">
                Cancel
              </button>
              <button onClick={handleRequest} disabled={requesting} className="btn-primary flex-1 disabled:opacity-60">
                {requesting ? 'Sending…' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodDetailPage;
