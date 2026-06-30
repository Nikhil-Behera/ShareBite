import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRequests } from '../services/requestService';
import { LoadingSpinner, EmptyState, StatusBadge } from '../components/ui';
import { MapPin, Clock, Package, ArrowRight, Leaf, Drumstick } from 'lucide-react';
import toast from 'react-hot-toast';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getMyRequests();
        setRequests(data.requests || []);
      } catch {
        toast.error('Could not load your requests.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  const counts = {
    all: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    accepted: requests.filter((r) => r.status === 'accepted').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  };

  if (loading) return <LoadingSpinner text="Loading your requests…" />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-dark">My Requests 📬</h1>
        <p className="text-muted text-sm mt-1">Track all the food you've requested.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { value: 'all', label: 'All' },
          { value: 'pending', label: '⏳ Pending' },
          { value: 'accepted', label: '✅ Accepted' },
          { value: 'rejected', label: '❌ Rejected' },
        ].map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 whitespace-nowrap ${
              filter === value
                ? 'bg-primary border-primary text-dark shadow-soft'
                : 'bg-white border-gray-200 text-dark-2 hover:border-primary/50'
            }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === value ? 'bg-white/40 text-dark' : 'bg-gray-100 text-muted'}`}>
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          emoji="🍽️"
          title={filter === 'all' ? "You haven't requested any food yet" : `No ${filter} requests`}
          subtitle={
            filter === 'all'
              ? 'Browse available food near you and make your first request!'
              : `None of your requests are ${filter} yet.`
          }
          actionLabel={filter === 'all' ? 'Browse Food' : undefined}
          onAction={() => (window.location.href = '/browse')}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const food = req.food;
            const isExpired = food && new Date(food.availableTill) < new Date();

            return (
              <div key={req._id} className="card p-4 sm:p-5 flex gap-4 items-start">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-3xl">
                  {food?.imageUrl ? (
                    <img src={food.imageUrl} alt={food.title} className="w-full h-full object-cover" />
                  ) : (
                    food?.isVeg ? '🥗' : '🍗'
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-semibold text-dark text-base leading-snug truncate max-w-[200px]">
                        {food?.title || 'Deleted Post'}
                      </h3>
                      {food && (
                        <div className="flex items-center gap-1 mt-1">
                          {food.isVeg ? (
                            <span className="badge-veg text-[11px] py-0.5">
                              <Leaf size={10} /> Veg
                            </span>
                          ) : (
                            <span className="badge-nonveg text-[11px] py-0.5">
                              <Drumstick size={10} /> Non-Veg
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  {food && (
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted mb-2">
                      <span className="flex items-center gap-1"><Package size={11} /> {food.quantity}</span>
                      <span className="flex items-center gap-1"><MapPin size={11} /> {food.location}</span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {isExpired ? (
                          <span className="text-red-400">Expired</span>
                        ) : (
                          `Till ${formatDate(food.availableTill)}`
                        )}
                      </span>
                    </div>
                  )}

                  {/* Donor info shown when accepted */}
                  {req.status === 'accepted' && food?.donor && (
                    <div className="bg-green-50 rounded-xl px-3 py-2 text-xs text-green-700 mt-1">
                      ✅ <strong>Pickup confirmed!</strong> Contact {food.donor.name}
                      {food.donor.phone && ` at ${food.donor.phone}`} for pickup.
                    </div>
                  )}

                  {req.message && (
                    <p className="text-xs text-muted italic mt-1">Your note: "{req.message}"</p>
                  )}

                  <p className="text-[11px] text-muted mt-2">
                    Requested on {formatDate(req.createdAt)}
                  </p>

                  {food && (
                    <Link
                      to={`/food/${food._id}`}
                      className="text-xs text-primary font-semibold hover:underline mt-1 inline-flex items-center gap-1"
                    >
                      View Post <ArrowRight size={11} />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequestsPage;
