import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMe, updateProfile } from '../services/authService';
import toast from 'react-hot-toast';
import { User, Phone, MapPin, FileText, Save } from 'lucide-react';

const ProfilePage = () => {
  const { user: authUser, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', location: '', bio: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getMe();
        const u = data.user;
        setForm({ name: u.name || '', phone: u.phone || '', location: u.location || '', bio: u.bio || '' });
      } catch {
        toast.error('Could not load profile.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name cannot be empty.'); return; }
    setSaving(true);
    try {
      const { data } = await updateProfile(form);
      updateUser({ ...authUser, name: data.user.name });
      toast.success('Profile updated! ✅');
      setEditMode(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name
    ? form.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-dark mb-6">My Profile 👤</h1>

      {/* Avatar + role card */}
      <div className="card p-6 flex items-center gap-5 mb-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-dark text-2xl font-bold flex-shrink-0">
          {initials}
        </div>
        <div>
          <h2 className="text-xl font-bold text-dark">{form.name}</h2>
          <p className="text-muted text-sm">{authUser?.email}</p>
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-accent/20 text-dark-2 font-semibold capitalize">
            {authUser?.role === 'donor' ? '🤲 Food Donor' : '🍽️ Food Receiver'}
          </span>
        </div>
        <button
          onClick={() => setEditMode(!editMode)}
          className="ml-auto btn-secondary text-sm"
        >
          {editMode ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Profile form */}
      <div className="card p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2 flex items-center gap-1.5">
              <User size={14} className="text-muted" /> Full Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              disabled={!editMode}
              className={`input-field ${!editMode ? 'bg-app-bg cursor-not-allowed opacity-70' : ''}`}
            />
          </div>

          {/* Email (read-only) */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2">Email</label>
            <input
              type="email"
              value={authUser?.email}
              disabled
              className="input-field bg-app-bg cursor-not-allowed opacity-70"
            />
            <p className="text-xs text-muted">Email cannot be changed.</p>
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2 flex items-center gap-1.5">
              <Phone size={14} className="text-muted" /> Phone Number
              <span className="text-muted text-xs">(shown to receivers when accepted)</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              disabled={!editMode}
              placeholder="e.g. 9876543210"
              className={`input-field ${!editMode ? 'bg-app-bg cursor-not-allowed opacity-70' : ''}`}
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2 flex items-center gap-1.5">
              <MapPin size={14} className="text-muted" /> Your Area / Location
            </label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              disabled={!editMode}
              placeholder="e.g. Rohini, Delhi"
              className={`input-field ${!editMode ? 'bg-app-bg cursor-not-allowed opacity-70' : ''}`}
            />
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-dark-2 flex items-center gap-1.5">
              <FileText size={14} className="text-muted" /> Short Bio
              <span className="text-muted text-xs">(optional)</span>
            </label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              disabled={!editMode}
              rows={3}
              placeholder="A little about yourself…"
              maxLength={200}
              className={`input-field resize-none ${!editMode ? 'bg-app-bg cursor-not-allowed opacity-70' : ''}`}
            />
            {editMode && <p className="text-xs text-muted text-right">{form.bio.length}/200</p>}
          </div>

          {editMode && (
            <button
              type="submit"
              disabled={saving}
              className="btn-primary w-full py-3 text-base disabled:opacity-60"
            >
              {saving ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                  Saving…
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Save size={16} /> Save Changes
                </span>
              )}
            </button>
          )}
        </form>
      </div>

      {/* Tip */}
      <div
        className="mt-6 rounded-2xl px-5 py-4 text-sm text-dark-2"
        style={{ background: 'linear-gradient(135deg, #EDF7F6 0%, #9DF9EF 100%)' }}
      >
        💡 <strong>Tip:</strong> Adding your phone number helps receivers contact you quickly after a request is accepted.
      </div>
    </div>
  );
};

export default ProfilePage;
