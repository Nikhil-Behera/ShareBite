import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UtensilsCrossed, Menu, X, ChevronDown, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/browse', label: 'Browse Food' },
    ...(user?.role === 'donor'
      ? [
          { to: '/donate', label: 'Donate Food' },
          { to: '/my-posts', label: 'My Posts' },
        ]
      : []),
    ...(user?.role === 'receiver' ? [{ to: '/my-requests', label: 'My Requests' }] : []),
  ];

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass shadow-md py-2' : 'bg-app-bg py-4'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-2xl group-hover:scale-110 transition-transform duration-200">🍱</span>
          <span className="font-bold text-xl text-dark">
            Share<span className="text-primary">Bite</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/15 text-dark font-semibold'
                    : 'text-dark-2 hover:bg-primary/10 hover:text-dark'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-full px-3 py-1.5 hover:bg-primary/10 transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-dark text-xs font-bold">
                  {initials}
                </div>
                <span className="hidden sm:block text-sm font-medium text-dark max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-muted transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-card-hover border border-gray-100 overflow-hidden animate-scale-in">
                  <div className="px-4 py-3 border-b border-gray-50">
                    <p className="text-xs text-muted font-medium">Signed in as</p>
                    <p className="text-sm font-semibold text-dark truncate">{user.name}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-muted font-medium capitalize">
                      {user.role}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-dark-2 hover:bg-app-bg transition-colors"
                  >
                    <User size={15} className="text-muted" />
                    My Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost text-sm">
                Log In
              </Link>
              <Link to="/register" className="btn-primary text-sm">
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-primary/10 transition-colors"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 flex flex-col gap-1 animate-slide-up">
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary/15 text-dark font-semibold' : 'text-dark-2 hover:bg-app-bg'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          {user && (
            <>
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-dark-2 hover:bg-app-bg"
              >
                Profile
              </Link>
              <button
                onClick={() => { handleLogout(); setMenuOpen(false); }}
                className="text-left px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50"
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}

      {/* Overlay to close dropdowns */}
      {(profileOpen || menuOpen) && (
        <div
          className="fixed inset-0 z-[-1]"
          onClick={() => { setProfileOpen(false); setMenuOpen(false); }}
        />
      )}
    </nav>
  );
};

export default Navbar;
