import { Link } from 'react-router-dom';
import { MapPin, Clock, Package, Leaf, Drumstick } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Gradient fallback backgrounds for cards without images
const VEG_GRADIENT = 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)';
const NONVEG_GRADIENT = 'linear-gradient(135deg, #ffe4cc 0%, #fcd5a0 100%)';

const timeLeft = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
  if (diff <= 0) return { text: 'Expired', urgent: true };
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours === 0) return { text: `${mins}m left`, urgent: true };
  if (hours < 3) return { text: `${hours}h ${mins}m left`, urgent: true };
  if (hours < 24) return { text: `${hours}h left`, urgent: false };
  const days = Math.floor(hours / 24);
  return { text: `${days}d left`, urgent: false };
};

const FoodCard = ({ post, onRequest }) => {
  const { user } = useAuth();
  const { text: timeText, urgent } = timeLeft(post.availableTill);

  const canRequest = user?.role === 'receiver';

  return (
    <div className="card card-hover group flex flex-col overflow-hidden">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {post.imageUrl ? (
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        {/* Fallback gradient */}
        <div
          className="w-full h-full flex items-center justify-center text-5xl"
          style={{
            background: post.isVeg ? VEG_GRADIENT : NONVEG_GRADIENT,
            display: post.imageUrl ? 'none' : 'flex',
          }}
        >
          {post.isVeg ? '🥗' : '🍗'}
        </div>

        {/* Veg badge — top left */}
        <div className="absolute top-3 left-3">
          {post.isVeg ? (
            <span className="badge-veg">
              <Leaf size={11} />
              Veg
            </span>
          ) : (
            <span className="badge-nonveg">
              <Drumstick size={11} />
              Non-Veg
            </span>
          )}
        </div>

        {/* Time badge — top right */}
        <div
          className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${
            urgent
              ? 'bg-red-500 text-white'
              : 'bg-white/90 text-dark-2'
          }`}
        >
          <Clock size={10} className="inline mr-1" />
          {timeText}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div>
          <h3 className="font-semibold text-dark text-base leading-snug line-clamp-1 group-hover:text-primary-hover transition-colors">
            {post.title}
          </h3>
          <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">
            {post.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-dark-2">
          <span className="flex items-center gap-1">
            <Package size={12} className="text-muted" />
            {post.quantity}
          </span>
          <span className="flex items-center gap-1">
            <MapPin size={12} className="text-muted" />
            <span className="truncate max-w-[120px]">{post.location}</span>
          </span>
        </div>

        {/* Donor + CTA */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
          <span className="text-xs text-muted font-medium truncate max-w-[100px]">
            by {post.donor?.name || 'Anonymous'}
          </span>

          {canRequest ? (
            <button
              onClick={() => onRequest && onRequest(post)}
              className="btn-primary text-xs px-4 py-1.5"
            >
              Request
            </button>
          ) : (
            <Link
              to={`/food/${post._id}`}
              className="text-xs text-primary font-semibold hover:underline"
            >
              View Details →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
