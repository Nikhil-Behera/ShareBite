import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost } from '../services/foodService';
import toast from 'react-hot-toast';
import { ImageIcon, CheckCircle } from 'lucide-react';

const CATEGORIES = [
  { label: '🍚 Cooked Meal', value: 'cooked' },
  { label: '🥦 Raw Groceries', value: 'groceries' },
  { label: '🎂 Baked Goods', value: 'baked' },
  { label: '🥡 Packaged Food', value: 'packaged' },
  { label: '🥗 Fruits & Veggies', value: 'fruits' },
  { label: '🍱 Other', value: 'other' },
];

const INITIAL = {
  title: '',
  description: '',
  isVeg: true,
  quantity: '',
  location: '',
  availableTill: '',
  imageUrl: '',
};

const DonatePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  // Get tomorrow at noon as default for availableTill
  const getTomorrowNoon = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(12, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, description, quantity, location, availableTill } = form;
    if (!title || !description || !quantity || !location || !availableTill) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (new Date(availableTill) <= new Date()) {
      toast.error('Available till time must be in the future.');
      return;
    }
    setLoading(true);
    try {
      await createPost(form);
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create post.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 animate-scale-in">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-5">
          <CheckCircle size={40} className="text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-dark mb-2">Food Posted! 🎉</h2>
        <p className="text-muted text-sm max-w-sm leading-relaxed mb-6">
          Your food post is now live. Someone nearby might reach out to you soon.
          Thank you for reducing waste! ❤️
        </p>
        <div className="flex gap-3">
          <button onClick={() => { setForm(INITIAL); setSuccess(false); }} className="btn-secondary">
            Post Another
          </button>
          <button onClick={() => navigate('/my-posts')} className="btn-primary">
            View My Posts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark">Share Your Food 🤲</h1>
        <p className="text-muted mt-1 text-sm">
          Fill in the details below. Takes less than 2 minutes.
        </p>
      </div>

      <div className="card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Food Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2" htmlFor="title">
              Food Name <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Dal Rice, Birthday Cake, Fresh Bread"
              className="input-field"
              maxLength={100}
            />
          </div>

          {/* Veg/Non-veg toggle */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-dark-2">Food Type</label>
            <div className="flex gap-3">
              {[
                { value: true, label: '🌿 Vegetarian', color: 'green' },
                { value: false, label: '🍗 Non-Vegetarian', color: 'orange' },
              ].map(({ value, label, color }) => (
                <button
                  key={String(value)}
                  type="button"
                  onClick={() => setForm({ ...form, isVeg: value })}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                    form.isVeg === value
                      ? value
                        ? 'border-green-400 bg-green-50 text-green-700'
                        : 'border-orange-400 bg-orange-50 text-orange-600'
                      : 'border-gray-200 text-dark-2 hover:border-gray-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2" htmlFor="description">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What's the food? Any details about freshness, allergens, how it's packed, etc."
              className="input-field resize-none"
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-muted text-right">{form.description.length}/500</p>
          </div>

          {/* Quantity + Location row */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2" htmlFor="quantity">
                Quantity <span className="text-red-400">*</span>
              </label>
              <input
                id="quantity"
                type="text"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 4 servings, 1kg, 2 boxes"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2" htmlFor="location">
                Pickup Location <span className="text-red-400">*</span>
              </label>
              <input
                id="location"
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Sector 4, Rohini, Delhi"
                className="input-field"
              />
            </div>
          </div>

          {/* Available Till */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2" htmlFor="availableTill">
              Available Till <span className="text-red-400">*</span>
            </label>
            <input
              id="availableTill"
              type="datetime-local"
              name="availableTill"
              value={form.availableTill}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 16)}
              defaultValue={getTomorrowNoon()}
              className="input-field"
            />
          </div>

          {/* Image URL */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2" htmlFor="imageUrl">
              Food Image URL <span className="text-muted text-xs">(optional)</span>
            </label>
            <div className="relative">
              <ImageIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="imageUrl"
                type="url"
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/food.jpg"
                className="input-field pl-11"
              />
            </div>
            {form.imageUrl && (
              <div className="mt-2 rounded-xl overflow-hidden h-36 bg-app-bg">
                <img
                  src={form.imageUrl}
                  alt="preview"
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 text-base disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                Posting…
              </span>
            ) : (
              'Post Food Now 🍱'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DonatePage;
