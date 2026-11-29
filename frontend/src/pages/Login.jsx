import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sprout, ArrowRight, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'buyer',
    phone: '',
    address: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDemoFill = (roleType) => {
    setMessage({ text: '', type: '' });
    setIsLogin(true);
    if (roleType === 'farmer') {
      setFormData({
        name: 'Kamal Perera',
        email: 'kamal@farmer.com',
        password: 'farmer123',
        role: 'farmer',
        phone: '',
        address: ''
      });
    } else if (roleType === 'buyer') {
      setFormData({
        name: 'Dilshan Silva',
        email: 'dilshan@buyer.com',
        password: 'buyer123',
        role: 'buyer',
        phone: '',
        address: ''
      });
    } else if (roleType === 'admin') {
      setFormData({
        name: 'Admin',
        email: 'admin@agrilink.com',
        password: 'admin123',
        role: 'admin',
        phone: '',
        address: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : formData;

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({
          text: data.message || data.error || 'Authentication failed. Please verify credentials.',
          type: 'error'
        });
        return;
      }

      if (isLogin) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.user.role);
        localStorage.setItem('name', data.user.name);

        if (data.user.role === 'farmer') {
          navigate('/farmer');
        } else {
          navigate('/buyer');
        }
      } else {
        setMessage({
          text: 'Registration successful! You can now sign in with your credentials.',
          type: 'success'
        });
        setIsLogin(true);
      }
    } catch {
      setMessage({
        text: 'Unable to reach backend server. Please verify backend service is running on port 5000.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-[90vh] flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: "linear-gradient(rgba(6, 78, 59, 0.75), rgba(6, 78, 59, 0.85)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80')"
      }}
    >
      <div className="relative z-10 w-full max-w-lg bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-6 sm:p-8 border border-emerald-200 my-8">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-2.5 bg-emerald-100 rounded-2xl text-emerald-800 mb-2">
            <Sprout size={32} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
            AgriLink
          </h1>
          <p className="text-xs sm:text-sm text-emerald-800 mt-1">
            {isLogin ? 'Sign in to access your direct marketplace account' : 'Join as a farmer or buyer today'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            type="button"
            className={`w-1/2 py-2.5 text-sm font-bold text-center border-b-2 transition ${
              isLogin ? 'border-emerald-700 text-emerald-900' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
            onClick={() => { setIsLogin(true); setMessage({ text: '', type: '' }); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`w-1/2 py-2.5 text-sm font-bold text-center border-b-2 transition ${
              !isLogin ? 'border-emerald-700 text-emerald-900' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
            onClick={() => { setIsLogin(false); setMessage({ text: '', type: '' }); }}
          >
            Create Account
          </button>
        </div>

        {/* Feedback Alert */}
        {message.text && (
          <div
            className={`p-3 rounded-xl mb-5 text-xs font-medium flex items-center space-x-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Kamal Perera"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Account Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="farmer">Farmer (Produce Seller)</option>
                  <option value="buyer">Buyer (Consumer / Restaurant / Retailer)</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Phone (Optional)</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. +94 77 123 4567"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">District / Location</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. Polonnaruwa"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. farmer@agrilink.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-700 focus:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-sm transition shadow-sm hover:shadow flex items-center justify-center space-x-2 disabled:opacity-50 mt-4"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>{isLogin ? 'Sign In to AgriLink' : 'Register Account'}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Demo Account Quick-Fill Buttons */}
        <div className="mt-6 pt-5 border-t border-gray-200">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider text-center mb-2">
            Instant Demo Logins
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoFill('farmer')}
              className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 transition text-center"
            >
              Demo Farmer
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('buyer')}
              className="py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold rounded-lg border border-blue-200 transition text-center"
            >
              Demo Buyer
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('admin')}
              className="py-1.5 px-2 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-semibold rounded-lg border border-purple-200 transition text-center"
            >
              Demo Admin
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
