import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Save,
  CheckCircle,
  AlertCircle,
  Shield,
  Calendar,
  Loader2
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    role: '',
    phone: '',
    address: '',
    bio: '',
    createdAt: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [profileMessage, setProfileMessage] = useState({ text: '', type: '' });
  const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const user = await res.json();
          setProfileData({
            name: user.name || '',
            email: user.email || '',
            role: user.role || 'buyer',
            phone: user.phone || '',
            address: user.address || '',
            bio: user.bio || '',
            createdAt: user.createdAt || ''
          });
        } else {
          throw new Error('Failed to fetch profile');
        }
      } catch {
        setProfileMessage({ text: 'Failed to load profile. Please sign in again.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMessage({ text: '', type: '' });
    setSavingProfile(true);

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileData.name,
          phone: profileData.phone,
          address: profileData.address,
          bio: profileData.bio
        })
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('name', data.user.name);
        setProfileMessage({ text: 'Profile updated successfully!', type: 'success' });
      } else {
        setProfileMessage({ text: data.message || 'Failed to update profile', type: 'error' });
      }
    } catch {
      setProfileMessage({ text: 'Unable to connect to server', type: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ text: '', type: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ text: 'New passwords do not match', type: 'error' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordMessage({ text: 'New password must be at least 6 characters', type: 'error' });
      return;
    }

    setSavingPassword(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      const data = await res.json();
      if (res.ok) {
        setPasswordMessage({ text: 'Password changed successfully!', type: 'success' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setPasswordMessage({ text: data.message || 'Failed to change password', type: 'error' });
      }
    } catch {
      setPasswordMessage({ text: 'Unable to connect to server', type: 'error' });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin mb-2" />
        <p className="text-sm text-gray-500">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Account Settings</h1>
        <p className="text-sm text-gray-600 mt-1">Manage your personal information, contact info, and security.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Profile Overview Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5 h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-2xl font-bold mb-3 shadow-inner">
              {profileData.name.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-lg font-bold text-gray-900">{profileData.name}</h2>
            <p className="text-xs text-gray-500">{profileData.email}</p>
            <span className="mt-2 text-xs font-bold uppercase tracking-wider bg-emerald-700 text-white px-3 py-1 rounded-full">
              {profileData.role} Account
            </span>
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-3 text-xs text-gray-600">
            <div className="flex items-center space-x-2">
              <Shield size={15} className="text-emerald-700" />
              <span>Verified Role: <strong className="capitalize text-gray-800">{profileData.role}</strong></span>
            </div>
            {profileData.createdAt && (
              <div className="flex items-center space-x-2">
                <Calendar size={15} className="text-emerald-700" />
                <span>Member since: {new Date(profileData.createdAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Forms */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Edit Profile Details */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <User size={18} className="text-emerald-700" />
              <span>Personal Details</span>
            </h3>

            {profileMessage.text && (
              <div
                className={`p-3 rounded-xl mb-4 text-xs font-medium flex items-center space-x-2 ${
                  profileMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {profileMessage.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
                <span>{profileMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={profileData.name}
                    onChange={handleProfileChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={profileData.email}
                    className="w-full px-3 py-2 border border-gray-200 bg-gray-50 text-gray-500 rounded-lg text-sm cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Phone Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      name="phone"
                      placeholder="e.g. +94 77 123 4567"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Location / Address</label>
                  <input
                    type="text"
                    name="address"
                    placeholder="e.g. Polonnaruwa, Sri Lanka"
                    value={profileData.address}
                    onChange={handleProfileChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Short Bio</label>
                <textarea
                  name="bio"
                  rows={3}
                  placeholder="Share a short bio about your farm, crop varieties, or purchasing requirements..."
                  value={profileData.bio}
                  onChange={handleProfileChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-semibold transition flex items-center space-x-2 disabled:opacity-50"
              >
                {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Lock size={18} className="text-emerald-700" />
              <span>Change Security Password</span>
            </h3>

            {passwordMessage.text && (
              <div
                className={`p-3 rounded-xl mb-4 text-xs font-medium flex items-center space-x-2 ${
                  passwordMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {passwordMessage.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
                <span>{passwordMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  required
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    required
                    placeholder="Min 6 characters"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    placeholder="Re-type new password"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="px-5 py-2.5 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-sm font-semibold transition flex items-center space-x-2 disabled:opacity-50"
              >
                {savingPassword ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
