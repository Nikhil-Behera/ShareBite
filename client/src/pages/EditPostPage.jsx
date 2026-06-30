import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getFoodPost, updatePost } from '../services/foodService';
import { LoadingSpinner } from '../components/ui';
import { ArrowLeft, ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const EditPostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getFoodPost(id);
        const p = data.post;
        setForm({
          title: p.title,
          description: p.description,
          isVeg: p.isVeg,
          quantity: p.quantity,
          location: p.location,
          availableTill: new Date(p.availableTill).toISOString().slice(0, 16),
          imageUrl: p.imageUrl || '',
          status: p.status,
        });
      } catch {
        toast.error('Post not found.');
        navigate('/my-posts');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.quantity || !form.location || !form.availableTill) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      await updatePost(id, form);
      toast.success('Post updated! ✏️');
      navigate('/my-posts');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading post…" />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => navigate('/my-posts')} className="btn-ghost mb-6 text-sm pl-2">
        <ArrowLeft size={16} /> Back to My Posts
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark">Edit Food Post ✏️</h1>
        <p className="text-muted text-sm mt-1">Update the details below and save.</p>
      </div>

      <div className="card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2">Food Name *</label>
            <input type="text" name="title" value={form.title} onChange={handleChange} className="input-field" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-dark-2">Food Type</label>
            <div className="flex gap-3">
              {[
                { value: 'true', label: '🌿 Vegetarian' },
                { value: 'false', label: '🍗 Non-Vegetarian' },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, isVeg: value === 'true' })}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                    String(form.isVeg) === value
                      ? value === 'true'
                        ? 'border-green-400 bg-green-50 text-green-700'
                        : 'border-orange-400 bg-orange-50 text-orange-600'
                      : 'border-gray-200 text-dark-2'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input-field resize-none" maxLength={500} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2">Quantity *</label>
              <input type="text" name="quantity" value={form.quantity} onChange={handleChange} className="input-field" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-dark-2">Location *</label>
              <input type="text" name="location" value={form.location} onChange={handleChange} className="input-field" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2">Available Till *</label>
            <input type="datetime-local" name="availableTill" value={form.availableTill} onChange={handleChange} className="input-field" />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2">Image URL</label>
            <div className="relative">
              <ImageIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input type="url" name="imageUrl" value={form.imageUrl} onChange={handleChange} className="input-field pl-11" placeholder="https://..." />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2">Status</label>
            <select name="status" value={form.status} onChange={handleChange} className="input-field">
              <option value="active">Active</option>
              <option value="inactive">Inactive (Hide from Browse)</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/my-posts')} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPostPage;
