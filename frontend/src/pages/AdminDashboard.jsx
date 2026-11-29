import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Users,
  Package,
  ShoppingBasket,
  TrendingUp,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Trash2,
  MapPin,
  RefreshCw,
  Sprout
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'crops' | 'orders'

  // Data states
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [crops, setCrops] = useState([]);
  const [orders, setOrders] = useState([]);

  // Filter & Search states
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  const [cropSearch, setCropSearch] = useState('');
  const [cropStatusFilter, setCropStatusFilter] = useState('all');

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Loading & Notification states
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ text: '', type: '' });

  const adminName = localStorage.getItem('name') || 'Administrator';

  const showNotification = (text, type = 'success') => {
    setNotification({ text, type });
    setTimeout(() => setNotification({ text: '', type: '' }), 5000);
  };

  const fetchOverview = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setOverview(await res.json());
      }
    } catch {
      console.error('Failed to load admin overview');
    }
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(await res.json());
      }
    } catch {
      console.error('Failed to load users');
    }
  };

  const fetchCrops = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/crops`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setCrops(await res.json());
      }
    } catch {
      console.error('Failed to load crops');
    }
  };

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setOrders(await res.json());
      }
    } catch {
      console.error('Failed to load orders');
    }
  };

  // Initial Guard and Load
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'admin') {
      navigate('/login');
      return;
    }

    let ignore = false;
    async function loadAll() {
      try {
        const [overviewRes, usersRes, cropsRes, ordersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/admin/overview`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/api/admin/crops`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/api/admin/orders`, { headers: { Authorization: `Bearer ${token}` } })
        ]);

        if (overviewRes.status === 401 || overviewRes.status === 403) {
          navigate('/login');
          return;
        }

        if (!ignore && overviewRes.ok && usersRes.ok && cropsRes.ok && ordersRes.ok) {
          setOverview(await overviewRes.json());
          setUsers(await usersRes.json());
          setCrops(await cropsRes.json());
          setOrders(await ordersRes.json());
        }
      } catch {
        if (!ignore) showNotification('Failed to connect to admin API', 'error');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadAll();
    return () => { ignore = true; };
  }, [navigate]);

  // Admin Actions: Change User Role
  const handleChangeUserRole = async (userId, newRole) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message);
        fetchUsers();
        fetchOverview();
      } else {
        showNotification(data.message || 'Failed to update user role', 'error');
      }
    } catch {
      showNotification('Error updating user role', 'error');
    }
  };

  // Admin Actions: Delete User
  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}" and all their records?`)) {
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message);
        fetchUsers();
        fetchCrops();
        fetchOverview();
      } else {
        showNotification(data.message || 'Cannot delete user', 'error');
      }
    } catch {
      showNotification('Error deleting user', 'error');
    }
  };

  // Admin Actions: Toggle Crop Visibility
  const handleToggleCropVisibility = async (cropId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/crops/${cropId}/visibility`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message);
        fetchCrops();
        fetchOverview();
      } else {
        showNotification(data.message || 'Failed to toggle visibility', 'error');
      }
    } catch {
      showNotification('Error toggling crop visibility', 'error');
    }
  };

  // Admin Actions: Delete Crop
  const handleDeleteCrop = async (cropId, cropName) => {
    if (!window.confirm(`Are you sure you want to delete listing "${cropName}"?`)) {
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/crops/${cropId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message);
        fetchCrops();
        fetchOverview();
      } else {
        showNotification(data.message || 'Cannot delete crop', 'error');
      }
    } catch {
      showNotification('Error deleting crop', 'error');
    }
  };

  // Admin Actions: Update Order Status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message);
        fetchOrders();
        fetchCrops();
        fetchOverview();
      } else {
        showNotification(data.message || 'Failed to update order status', 'error');
      }
    } catch {
      showNotification('Error updating order status', 'error');
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.address && u.address.toLowerCase().includes(userSearch.toLowerCase()));
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  // Filtered Crops
  const filteredCrops = crops.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(cropSearch.toLowerCase()) ||
      c.category.toLowerCase().includes(cropSearch.toLowerCase()) ||
      (c.farmer?.name && c.farmer.name.toLowerCase().includes(cropSearch.toLowerCase())) ||
      (c.location && c.location.toLowerCase().includes(cropSearch.toLowerCase()));
    const matchesStatus = cropStatusFilter === 'all' || c.status === cropStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      (o.buyer?.name && o.buyer.name.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (o.farmer?.name && o.farmer.name.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (o.crop?.name && o.crop.name.toLowerCase().includes(orderSearch.toLowerCase()));
    const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-xs text-gray-500 font-semibold">Loading system administration console...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Top Header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-2xl text-purple-800">
              <Shield size={32} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  ADMINISTRATION CONSOLE
                </span>
                <span className="text-[10px] font-extrabold bg-purple-700 text-white px-2 py-0.5 rounded-full">
                  SUPERUSER
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-gray-900">
                System Master Control
              </h1>
              <p className="text-xs text-gray-500">
                Logged in as <strong>{adminName}</strong>. You have full authority to moderate farmers, buyers, listings, and orders.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                fetchOverview();
                fetchUsers();
                fetchCrops();
                fetchOrders();
                showNotification('Platform data refreshed!');
              }}
              className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
            >
              <RefreshCw size={14} />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        {notification.text && (
          <div
            className={`p-4 rounded-xl text-sm font-semibold flex items-center space-x-2 ${
              notification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{notification.text}</span>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex flex-wrap border-b border-gray-200 gap-2 sm:gap-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 text-sm font-bold border-b-2 flex items-center space-x-2 transition ${
              activeTab === 'overview'
                ? 'border-purple-700 text-purple-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <TrendingUp size={17} />
            <span>Platform Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 text-sm font-bold border-b-2 flex items-center space-x-2 transition ${
              activeTab === 'users'
                ? 'border-purple-700 text-purple-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Users size={17} />
            <span>Users & Accounts ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('crops')}
            className={`pb-3 text-sm font-bold border-b-2 flex items-center space-x-2 transition ${
              activeTab === 'crops'
                ? 'border-purple-700 text-purple-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Package size={17} />
            <span>All Crop Listings ({crops.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm font-bold border-b-2 flex items-center space-x-2 transition ${
              activeTab === 'orders'
                ? 'border-purple-700 text-purple-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <ShoppingBasket size={17} />
            <span>Global Orders ({orders.length})</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
                <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
                  <Users size={14} className="text-purple-600" />
                  <span>Total Users</span>
                </span>
                <span className="text-3xl font-extrabold text-gray-900 block">
                  {overview.totalUsers}
                </span>
                <div className="text-[11px] text-gray-500">
                  {overview.farmersCount} Farmers • {overview.buyersCount} Buyers
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
                <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
                  <Package size={14} className="text-emerald-600" />
                  <span>All Listed Crops</span>
                </span>
                <span className="text-3xl font-extrabold text-emerald-900 block">
                  {overview.totalCrops}
                </span>
                <div className="text-[11px] text-gray-500">
                  {overview.availableCropsCount} active • {overview.hiddenCropsCount} hidden • {overview.soldCropsCount} sold
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
                <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
                  <ShoppingBasket size={14} className="text-blue-600" />
                  <span>Platform Orders</span>
                </span>
                <span className="text-3xl font-extrabold text-blue-900 block">
                  {overview.totalOrders}
                </span>
                <div className="text-[11px] text-gray-500">
                  {overview.pendingOrdersCount} pending • {overview.completedOrdersCount} fulfilled
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
                <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
                  <TrendingUp size={14} className="text-amber-600" />
                  <span>Trade Volume</span>
                </span>
                <div className="flex items-baseline space-x-1">
                  <span className="text-xs text-gray-400 font-bold">Rs.</span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                    {overview.totalRevenue.toLocaleString()}
                  </span>
                </div>
                <div className="text-[11px] text-gray-500">
                  Gross transacted on AgriLink
                </div>
              </div>
            </div>

            {/* Quick Admin Actions Banner */}
            <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold">Administrative Authority Active</h3>
                <p className="text-xs text-purple-200 max-w-xl">
                  You can change any user's role to promote them to admin or switch between farmer and buyer.
                  You can also hide or delete any crop, and override or cancel any customer order.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab('users')}
                  className="px-4 py-2 bg-white text-purple-900 rounded-xl text-xs font-bold hover:bg-purple-50 transition"
                >
                  Manage Users
                </button>
                <button
                  onClick={() => setActiveTab('crops')}
                  className="px-4 py-2 bg-purple-800 text-white border border-purple-600 rounded-xl text-xs font-bold hover:bg-purple-700 transition"
                >
                  Moderate Crops
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USERS MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  placeholder="Search user by name, email, or district..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
                <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
              </div>

              <div className="flex items-center space-x-1.5 w-full sm:w-auto">
                <span className="text-xs font-bold text-gray-400 uppercase mr-1">Role:</span>
                {['all', 'farmer', 'buyer', 'admin'].map((role) => (
                  <button
                    key={role}
                    onClick={() => setUserRoleFilter(role)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition ${
                      userRoleFilter === role
                        ? 'bg-purple-700 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            {/* Users Table / List */}
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No users found matching search criteria.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Current Role</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">District</th>
                      <th className="py-3 px-4">Role Control</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50/60 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-gray-900">{u.name}</div>
                          <div className="text-gray-500 text-[11px]">{u.email}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                              u.role === 'admin'
                                ? 'bg-purple-100 text-purple-800'
                                : u.role === 'farmer'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-gray-600">
                          {u.phone || 'No phone'}
                        </td>

                        <td className="py-3.5 px-4 text-gray-600">
                          {u.address || 'Unspecified'}
                        </td>

                        <td className="py-3.5 px-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleChangeUserRole(u._id, e.target.value)}
                            className="px-2 py-1 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 focus:ring-1 focus:ring-purple-600"
                          >
                            <option value="farmer">Farmer</option>
                            <option value="buyer">Buyer</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"
                            title="Delete user"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CROPS MODERATION */}
        {activeTab === 'crops' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  placeholder="Search crop name, farmer, or category..."
                  value={cropSearch}
                  onChange={(e) => setCropSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
                <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
              </div>

              <div className="flex items-center space-x-1.5 w-full sm:w-auto">
                <span className="text-xs font-bold text-gray-400 uppercase mr-1">Status:</span>
                {['all', 'available', 'hidden', 'sold'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setCropStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition ${
                      cropStatusFilter === st
                        ? 'bg-purple-700 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Crop Grid */}
            {filteredCrops.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No crops found matching filter criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCrops.map((crop) => (
                  <article
                    key={crop._id}
                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition"
                  >
                    <div>
                      <div className="relative h-40 bg-emerald-900">
                        <img
                          src={crop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'}
                          alt={crop.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 bg-black/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {crop.category}
                        </span>
                        <span
                          className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            crop.status === 'available'
                              ? 'bg-emerald-600 text-white'
                              : crop.status === 'hidden'
                              ? 'bg-gray-700 text-white'
                              : 'bg-red-600 text-white'
                          }`}
                        >
                          {crop.status}
                        </span>
                      </div>

                      <div className="p-4 space-y-2">
                        <h4 className="font-bold text-gray-900 text-sm">{crop.name}</h4>
                        <p className="text-xs text-gray-500 flex items-center space-x-1">
                          <Sprout size={13} className="text-emerald-700" />
                          <span>Farmer: <strong>{crop.farmer?.name || 'Local Farmer'}</strong></span>
                        </p>
                        <p className="text-xs text-gray-500 flex items-center space-x-1">
                          <MapPin size={13} className="text-emerald-700" />
                          <span>{crop.location}</span>
                        </p>

                        <div className="pt-2 flex items-center justify-between border-t border-gray-100 text-xs">
                          <span className="text-gray-500">
                            Stock: <strong>{crop.quantity} {crop.unit}</strong>
                          </span>
                          <span className="font-extrabold text-emerald-800">
                            Rs. {crop.pricePerUnit} /{crop.unit}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleCropVisibility(crop._id)}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1 ${
                          crop.status === 'hidden'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {crop.status === 'hidden' ? <Eye size={13} /> : <EyeOff size={13} />}
                        <span>{crop.status === 'hidden' ? 'Unhide' : 'Hide'}</span>
                      </button>

                      <button
                        onClick={() => handleDeleteCrop(crop._id, crop.name)}
                        className="py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: GLOBAL ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  placeholder="Search by buyer, farmer, or crop name..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
                <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
              </div>

              <div className="flex items-center space-x-1.5 w-full sm:w-auto">
                <span className="text-xs font-bold text-gray-400 uppercase mr-1">Status:</span>
                {['all', 'pending', 'confirmed', 'shipped', 'completed', 'cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition ${
                      orderStatusFilter === st
                        ? 'bg-purple-700 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No orders match filter criteria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((o) => (
                  <div
                    key={o._id}
                    className="p-4 border border-gray-200 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:shadow-sm transition"
                  >
                    <div className="flex items-start space-x-3 text-xs">
                      <img
                        src={o.crop?.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80'}
                        alt="Crop"
                        className="w-14 h-14 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-gray-900">{o.crop?.name || 'Crop'}</h4>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.2 rounded-full capitalize ${
                              o.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : o.status === 'shipped'
                                ? 'bg-blue-100 text-blue-800'
                                : o.status === 'confirmed'
                                ? 'bg-purple-100 text-purple-800'
                                : o.status === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                        <p className="text-gray-600">
                          Buyer: <strong>{o.buyer?.name || 'Customer'}</strong> ({o.buyer?.email})
                        </p>
                        <p className="text-gray-600">
                          Farmer: <strong>{o.farmer?.name || 'Farmer'}</strong> ({o.farmer?.location || 'Farm'})
                        </p>
                        <p className="text-gray-500">
                          Delivery: {o.deliveryAddress || 'Standard address'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col items-end justify-between w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 gap-3 text-xs">
                      <div className="text-left md:text-right">
                        <span className="text-gray-500 block">
                          {o.quantity} units • Rs. {o.crop?.pricePerUnit || 0}
                        </span>
                        <span className="text-base font-extrabold text-emerald-800">
                          Rs. {o.total}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o._id, e.target.value)}
                          className="px-2 py-1 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-700"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
