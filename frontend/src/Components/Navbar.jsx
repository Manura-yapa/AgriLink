import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sprout, Menu, X, User, LogOut, ShoppingBasket, Package, Home, Shield } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const name = localStorage.getItem('name');

  const handleLogout = () => {
    localStorage.clear();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-emerald-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <span className="p-2 bg-emerald-800 rounded-xl group-hover:bg-emerald-700 transition">
              <Sprout className="h-6 w-6 text-emerald-300" />
            </span>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white group-hover:text-emerald-200 transition">
                AgriLink
              </span>
              <span className="text-[10px] text-emerald-300 -mt-1 tracking-wider uppercase">
                Farm to Market
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                isActive('/') ? 'bg-emerald-800 text-emerald-200' : 'text-emerald-100 hover:bg-emerald-800/60'
              }`}
            >
              <Home size={16} />
              <span>Home</span>
            </Link>

            <Link
              to="/buyer"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                isActive('/buyer') ? 'bg-emerald-800 text-emerald-200' : 'text-emerald-100 hover:bg-emerald-800/60'
              }`}
            >
              <ShoppingBasket size={16} />
              <span>Marketplace</span>
            </Link>

            {role === 'farmer' && (
              <Link
                to="/farmer"
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  isActive('/farmer') ? 'bg-emerald-800 text-emerald-200' : 'text-emerald-100 hover:bg-emerald-800/60'
                }`}
              >
                <Package size={16} />
                <span>Farmer Portal</span>
              </Link>
            )}

            {role === 'admin' && (
              <Link
                to="/admin"
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  isActive('/admin') ? 'bg-purple-800 text-purple-200 shadow-sm' : 'text-purple-200 bg-purple-900/60 hover:bg-purple-800'
                }`}
              >
                <Shield size={16} />
                <span>Admin Console</span>
              </Link>
            )}

            {token ? (
              <div className="flex items-center space-x-4 pl-4 border-l border-emerald-700/60">
                <Link
                  to="/profile"
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    isActive('/profile') ? 'bg-emerald-800 text-emerald-200' : 'text-emerald-100 hover:bg-emerald-800/60'
                  }`}
                >
                  <User size={16} />
                  <span>{name || 'Profile'}</span>
                  <span className="text-[10px] uppercase font-bold bg-emerald-700 text-emerald-200 px-1.5 py-0.5 rounded">
                    {role}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-red-600/80 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition shadow-sm"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 pl-4 border-l border-emerald-700/60">
                <Link
                  to="/login"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition shadow-sm"
                >
                  Sign In / Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-emerald-950 border-t border-emerald-800 px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2 py-2 text-base font-medium text-emerald-100 hover:text-white"
          >
            <Home size={18} />
            <span>Home</span>
          </Link>

          <Link
            to="/buyer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2 py-2 text-base font-medium text-emerald-100 hover:text-white"
          >
            <ShoppingBasket size={18} />
            <span>Marketplace</span>
          </Link>

          {role === 'farmer' && (
            <Link
              to="/farmer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2 py-2 text-base font-medium text-emerald-100 hover:text-white"
            >
              <Package size={18} />
              <span>Farmer Portal</span>
            </Link>
          )}

          {role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2 py-2 text-base font-medium text-purple-200 hover:text-white"
            >
              <Shield size={18} />
              <span>Admin Console</span>
            </Link>
          )}

          {token ? (
            <div className="pt-4 border-t border-emerald-800 space-y-3">
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-base font-medium text-emerald-100 hover:text-white"
              >
                <div className="flex items-center space-x-2">
                  <User size={18} />
                  <span>{name || 'Profile'}</span>
                </div>
                <span className="text-xs uppercase font-bold bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded">
                  {role}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-emerald-800">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition"
              >
                Sign In / Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
