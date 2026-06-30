import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFoodPosts } from '../services/foodService';
import { createRequest } from '../services/requestService';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import { LoadingSpinner, EmptyState, SkeletonCard, FilterChips } from '../components/ui';
import { Search, X } from 'lucide-react';
import toast from 'react-hot-toast';

const FILTERS = [
  { label: 'All', value: '' },
  { label: '🥗 Veg', value: 'true' },
  { label: '🍗 Non-Veg', value: 'false' },
  { label: '🆕 Newest', value: 'newest' },
];

// Simple debounce hook
const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

const BrowsePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [vegFilter, setVegFilter] = useState('');
  const [sort, setSort] = useState('');
  const [activeChip, setActiveChip] = useState('');
  const [requestingId, setRequestingId] = useState(null);

  const debouncedSearch = useDebounce(search, 400);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (vegFilter !== '' && vegFilter !== 'newest') params.isVeg = vegFilter;
      if (sort === 'newest' || vegFilter === 'newest') params.sort = 'newest';

      const { data } = await getFoodPosts(params);
      setPosts(data.posts || []);
    } catch {
      toast.error('Failed to load food posts.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, vegFilter, sort]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleChipChange = (val) => {
    setActiveChip(val);
    if (val === 'true' || val === 'false') {
      setVegFilter(val);
      setSort('');
    } else if (val === 'newest') {
      setVegFilter('');
      setSort('newest');
    } else {
      setVegFilter('');
      setSort('');
    }
  };

  const handleRequest = async (post) => {
    if (!user) {
      toast('Please log in to request food.', { icon: '🔒' });
      navigate('/login');
      return;
    }
    setRequestingId(post._id);
    try {
      await createRequest({ foodId: post._id, message: '' });
      toast.success('Request sent! The donor will review it. 🎉');
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send request.');
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark">Browse Food 🍽️</h1>
        <p className="text-muted mt-1 text-sm">Find freshly shared food near you. Request and pick it up.</p>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        {/* Search bar */}
        <div className="relative flex-1">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food name or location…"
            className="input-field pl-11 pr-10"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter chips */}
        <FilterChips filters={FILTERS} active={activeChip} onChange={handleChipChange} />
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-muted mb-5">
          {posts.length === 0
            ? 'No food available matching your search.'
            : `${posts.length} item${posts.length !== 1 ? 's' : ''} available`}
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          emoji="🍱"
          title="No food available right now"
          subtitle={
            search
              ? `No results for "${search}". Try a different keyword.`
              : 'Check back soon — someone might share food any moment!'
          }
          actionLabel={search ? 'Clear Search' : undefined}
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {posts.map((post) => (
            <div key={post._id} className={requestingId === post._id ? 'opacity-70 pointer-events-none' : ''}>
              <FoodCard post={post} onRequest={handleRequest} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowsePage;
