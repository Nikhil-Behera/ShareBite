import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerService } from '../services/authService';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Heart, Package } from 'lucide-react';

const RegisterPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receiver' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await registerService(form);
      login(data.token, data.user);
      toast.success(`Welcome to ShareBite, ${data.user.name}! 🎉`);
      navigate(data.user.role === 'donor' ? '/donate' : '/browse');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md animate-scale-in">
        <div className="card p-8 sm:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <span className="text-4xl">✨</span>
            <h1 className="text-2xl font-bold text-dark mt-3">Join ShareBite</h1>
            <p className="text-muted text-sm mt-1">Create your free account in seconds</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-dark-2">I want to…</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'donor', label: 'Share Food', emoji: '🤲', desc: 'Post extra food' },
                  { value: 'receiver', label: 'Find Food', emoji: '🍽️', desc: 'Browse & request' },
                ].map(({ value, label, emoji, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm({ ...form, role: value })}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-4 text-center transition-all duration-200 ${
                      form.role === value
                        ? 'border-primary bg-primary/10 shadow-soft'
                        : 'border-gray-200 bg-white hover:border-primary/50'
                    }`}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <span className="font-semibold text-sm text-dark">{label}</span>
                    <span className="text-xs text-muted">{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Priya Sharma"
                className="input-field"
                autoComplete="name"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2" htmlFor="reg-email">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input-field"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2" htmlFor="reg-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  className="input-field pr-12"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark-2 transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : (
                'Create Account 🍱'
              )}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-dark font-semibold hover:text-primary transition-colors">
              Log in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
