import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFoodPosts } from '../services/foodService';
import FoodCard from '../components/FoodCard';
import { SkeletonCard } from '../components/ui';
import { ArrowRight, Heart, Share2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const FOOD_TIPS = [
  '"Sharing food is sharing happiness." 🌿',
  '"One person\'s extra is another person\'s meal." ❤️',
  '"Small acts of sharing can change lives." ✨',
  '"Food tastes better when shared with someone who needs it." 🍽️',
];

const STEPS = [
  {
    emoji: '📸',
    title: 'Post Your Food',
    desc: 'Have extra food? Post it in seconds. Add details and location.',
  },
  {
    emoji: '📬',
    title: 'Someone Requests It',
    desc: 'A nearby person who needs it sends you a request.',
  },
  {
    emoji: '🤝',
    title: 'Share & Feel Good',
    desc: 'Hand it over. You\'ve just made someone\'s day.',
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [recentPosts, setRecentPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [tipIndex] = useState(() => Math.floor(Math.random() * FOOD_TIPS.length));

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const { data } = await getFoodPosts({ sort: 'newest' });
        setRecentPosts(data.posts.slice(0, 4));
      } catch {
        // silently fail — this is just a preview
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchRecent();
  }, []);

  return (
    <div className="font-poppins">
      {/* ─── Hero ─────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-app-bg">
        {/* Decorative blobs */}
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #51E2F5 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #FFA8B6 0%, transparent 70%)' }}
        />

        <div className="max-w-6xl mx-auto px-4 py-24 grid md:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div className="space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-accent/20 text-dark-2 text-sm px-4 py-1.5 rounded-full font-medium">
              <Heart size={14} className="text-accent fill-accent" />
              Reduce waste · Help someone nearby
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-dark leading-tight">
              Share Food.
              <br />
              <span
                style={{
                  background: 'linear-gradient(90deg, #51E2F5, #9DF9EF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Feed Someone.
              </span>
            </h1>

            <p className="text-lg text-dark-2 leading-relaxed max-w-md">
              Have extra food? Don't throw it away. Post it on ShareBite and let someone nearby
              who needs it pick it up. Simple as that.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/browse" className="btn-primary text-base px-8 py-3">
                Browse Food <ArrowRight size={18} />
              </Link>
              <Link to="/register" className="btn-outline text-base px-8 py-3">
                Start Sharing
              </Link>
            </div>

            {/* Tip */}
            <p className="text-sm text-muted italic pt-2">{FOOD_TIPS[tipIndex]}</p>
          </div>

          {/* Hero visual */}
          <div className="hidden md:flex justify-center items-center">
            <div className="relative">
              <div
                className="w-80 h-80 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #9DF9EF 0%, #51E2F5 50%, #EDF7F6 100%)' }}
              >
                <span className="text-[130px] animate-bounce" style={{ animationDuration: '3s' }}>
                  🍱
                </span>
              </div>
              {/* Floating badges */}
              <div className="absolute -top-4 -left-4 bg-white rounded-2xl shadow-card px-4 py-2 flex items-center gap-2 text-sm font-semibold text-dark">
                <span>🥗</span> Veg Available
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl shadow-card px-4 py-2 flex items-center gap-2 text-sm font-semibold text-dark">
                <span>📍</span> Nearby You
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── How it works ─────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-dark mb-3">How ShareBite Works</h2>
            <p className="text-muted max-w-md mx-auto">
              Three simple steps to share food and make a difference.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <div
                key={i}
                className="card p-7 text-center group hover:-translate-y-1 hover:shadow-card-hover transition-all duration-300"
              >
                <div
                  className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center text-3xl"
                  style={{ background: 'linear-gradient(135deg, #EDF7F6 0%, #9DF9EF 100%)' }}
                >
                  {step.emoji}
                </div>
                <div className="text-xs font-bold text-primary mb-2 tracking-wide uppercase">
                  Step {i + 1}
                </div>
                <h3 className="font-semibold text-dark text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Quote Banner ──────────────────────────────────── */}
      <section className="py-12" style={{ background: 'linear-gradient(135deg, #51E2F5 0%, #9DF9EF 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-2xl font-semibold text-dark leading-relaxed">
            Every meal shared is a step towards a waste-free world. 🌍
          </p>
          <p className="text-dark-2 text-sm mt-3 font-medium">
            Join our growing community of food sharers.
          </p>
        </div>
      </section>

      {/* ─── Recent food posts ─────────────────────────────── */}
      <section className="py-20 bg-app-bg">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-dark">Available Right Now</h2>
              <p className="text-muted mt-1 text-sm">Fresh posts from your community</p>
            </div>
            <Link
              to="/browse"
              className="btn-ghost text-sm hidden sm:flex"
            >
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {loadingPosts ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : recentPosts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentPosts.map((post) => (
                <FoodCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <span className="text-5xl">🌱</span>
              <p className="text-dark font-semibold mt-4">Be the first to share food today!</p>
              <p className="text-muted text-sm mt-1">No posts yet. Start the movement. ❤️</p>
              <Link to="/register" className="btn-primary mt-5 inline-flex">
                Start Sharing
              </Link>
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link to="/browse" className="btn-secondary text-sm">
              View All Food Posts
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Trust signals ─────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {[
              { icon: <Heart size={24} className="text-accent" />, label: 'Community-Driven', desc: 'Built by people who care' },
              { icon: <Share2 size={24} className="text-primary" />, label: 'Zero Waste Goal', desc: 'Every share counts' },
              { icon: <ShieldCheck size={24} className="text-secondary" />, label: 'Free to Use', desc: 'Always. No hidden fees.' },
            ].map(({ icon, label, desc }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-app-bg flex items-center justify-center">
                  {icon}
                </div>
                <p className="font-semibold text-dark text-sm">{label}</p>
                <p className="text-xs text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────── */}
      <section className="py-20 bg-app-bg">
        <div
          className="max-w-3xl mx-auto mx-4 rounded-3xl text-center px-8 py-14"
          style={{ background: 'linear-gradient(135deg, #EDF7F6 0%, #9DF9EF 60%, #51E2F5 100%)' }}
        >
          <span className="text-5xl mb-5 block">🤲</span>
          <h2 className="text-3xl font-bold text-dark mb-3">
            Ready to make a difference?
          </h2>
          <p className="text-dark-2 text-sm mb-7 leading-relaxed max-w-md mx-auto">
            Join ShareBite today. Share your extra food, reduce waste, and help someone who
            needs it most.
          </p>
          <Link to="/register" className="btn-primary text-base px-10 py-3">
            Create Your Account ✨
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-8 text-center text-sm text-muted">
        <p>
          Made with ❤️ by students who believe food is for sharing, not wasting.
        </p>
        <p className="mt-1">© 2025 ShareBite · Share Extra, Feed Someone</p>
      </footer>
    </div>
  );
};

export default HomePage;
