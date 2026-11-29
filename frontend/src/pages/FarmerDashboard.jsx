import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  Package,
  ShoppingBasket,
  Plus,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  MapPin,
  Loader2,
  X,
  Upload
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PRESET_PHOTOS = [
  { name: 'Red Rice', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80' },
  { name: 'Carrots', url: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5c317?auto=format&fit=crop&w=800&q=80' },
  { name: 'Tomatoes', url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80' },
  { name: 'Cinnamon', url: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=800&q=80' },
  { name: 'Mangoes', url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80' },
  { name: 'Chillies', url: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80' },
  { name: 'Bananas', url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80' },
  { name: 'Potatoes', url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80' }
];

export default function FarmerDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('listings'); // 'listings' | 'orders'
  const [listingFilter, setListingFilter] = useState('all'); // 'all' | 'available' | 'hidden' | 'sold'

  const [summary, setSummary] = useState({
    listingsCount: 0,
    availableCount: 0,
    hiddenCount: 0,
    soldCount: 0,
    totalOrders: 0,
    pendingOrdersCount: 0,
    completedOrdersCount: 0,
    totalRevenue: 0
  });

  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentCrop, setCurrentCrop] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [cropForm, setCropForm] = useState({
    name: '',
    category: 'Vegetables',
    quantity: '',
    unit: 'kg',
    pricePerUnit: '',
    location: '',
    image: '',
    description: '',
    harvestDate: new Date().toISOString().split('T')[0],
    status: 'available'
  });

  const farmerName = localStorage.getItem('name') || 'Farmer';

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const [summaryRes, listingsRes, ordersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/farmer/summary`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/farmer/listings`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/farmer/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (summaryRes.status === 401 || summaryRes.status === 403) {
        navigate('/login');
        return;
      }

      if (summaryRes.ok && listingsRes.ok && ordersRes.ok) {
        setSummary(await summaryRes.json());
        setListings(await listingsRes.json());
        setOrders(await ordersRes.json());
      } else {
        throw new Error('Failed to load farmer data');
      }
    } catch {
      setErrorMessage('Could not connect to the backend API. Please make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        const [summaryRes, listingsRes, ordersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/farmer/summary`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/api/farmer/listings`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/api/farmer/orders`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (summaryRes.status === 401 || summaryRes.status === 403) {
          navigate('/login');
          return;
        }

        if (summaryRes.ok && listingsRes.ok && ordersRes.ok && !ignore) {
          setSummary(await summaryRes.json());
          setListings(await listingsRes.json());
          setOrders(await ordersRes.json());
        }
      } catch {
        if (!ignore) setErrorMessage('Could not connect to the backend API. Please make sure the server is running.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadData();
    return () => { ignore = true; };
  }, [navigate]);

  const showNotification = (msg, isError = false) => {
    if (isError) {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(''), 5000);
    } else {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  };

  // Image Upload Handler (reads as base64)
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showNotification('Image size exceeds 5MB limit. Please choose a smaller photo.', true);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCropForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Open Edit Modal
  const openEditModal = (crop) => {
    setCurrentCrop(crop);
    setCropForm({
      name: crop.name,
      category: crop.category,
      quantity: crop.quantity,
      unit: crop.unit || 'kg',
      pricePerUnit: crop.pricePerUnit,
      location: crop.location || '',
      image: crop.image || '',
      description: crop.description || '',
      harvestDate: crop.harvestDate ? new Date(crop.harvestDate).toISOString().split('T')[0] : '',
      status: crop.status || 'available'
    });
    setShowEditModal(true);
  };

  // Add Crop Submit
  const handleAddCrop = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${API_BASE_URL}/api/farmer/listings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(cropForm)
      });

      const data = await res.json();
      if (res.ok) {
        showNotification('New crop listing created successfully!');
        setShowAddModal(false);
        setCropForm({
          name: '',
          category: 'Vegetables',
          quantity: '',
          unit: 'kg',
          pricePerUnit: '',
          location: '',
          image: '',
          description: '',
          harvestDate: new Date().toISOString().split('T')[0],
          status: 'available'
        });
        fetchData();
      } else {
        showNotification(data.message || 'Failed to add crop', true);
      }
    } catch {
      showNotification('Server connection error', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Edit Crop Submit
  const handleEditCrop = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${API_BASE_URL}/api/farmer/listings/${currentCrop._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(cropForm)
      });

      const data = await res.json();
      if (res.ok) {
        showNotification('Crop listing updated successfully!');
        setShowEditModal(false);
        setCurrentCrop(null);
        fetchData();
      } else {
        showNotification(data.message || 'Failed to update crop', true);
      }
    } catch {
      showNotification('Server connection error', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Visibility (Hide/Unhide)
  const handleToggleVisibility = async (cropId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/farmer/listings/${cropId}/toggle-visibility`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message);
        fetchData();
      } else {
        showNotification(data.message || 'Failed to toggle visibility', true);
      }
    } catch {
      showNotification('Error toggling crop visibility', true);
    }
  };

  // Delete Listing
  const handleDeleteListing = async (cropId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/farmer/listings/${cropId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification('Crop listing deleted successfully');
        fetchData();
      } else {
        showNotification(data.message || 'Cannot delete listing with active orders', true);
      }
    } catch {
      showNotification('Error deleting crop', true);
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/farmer/orders/${orderId}/status`, {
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
        fetchData();
      } else {
        showNotification(data.message || 'Failed to update order status', true);
      }
    } catch {
      showNotification('Error updating order status', true);
    }
  };

  // Filter listings based on active pill
  const filteredListings = listings.filter((c) => {
    if (listingFilter === 'all') return true;
    return c.status === listingFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Top Header Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-800">
              <Sprout size={30} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                FARMER PORTAL
              </span>
              <h1 className="text-2xl font-extrabold text-gray-900">
                Welcome, {farmerName}
              </h1>
              <p className="text-xs text-gray-500">
                Manage your harvest listings, fulfill buyer orders, and track your revenue.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setCropForm({
                name: '',
                category: 'Vegetables',
                quantity: '',
                unit: 'kg',
                pricePerUnit: '',
                location: '',
                image: '',
                description: '',
                harvestDate: new Date().toISOString().split('T')[0],
                status: 'available'
              });
              setShowAddModal(true);
            }}
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold transition shadow-sm flex items-center justify-center space-x-2"
          >
            <Plus size={18} />
            <span>Add New Crop</span>
          </button>
        </div>

        {/* Global Notifications */}
        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center space-x-2">
            <CheckCircle2 size={18} />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold flex items-center space-x-2">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* KPI Summary Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
              <Package size={14} className="text-emerald-600" />
              <span>Active Crops</span>
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                {summary.availableCount}
              </span>
              <span className="text-xs text-gray-500">of {summary.listingsCount} total</span>
            </div>
            <div className="text-[11px] text-gray-400">
              {summary.hiddenCount} hidden • {summary.soldCount} sold out
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
              <ShoppingBasket size={14} className="text-blue-600" />
              <span>Orders Received</span>
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-blue-900">
                {summary.totalOrders}
              </span>
              <span className="text-xs text-gray-500">total orders</span>
            </div>
            <div className="text-[11px] text-blue-600 font-medium">
              {summary.pendingOrdersCount} pending action
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>Completed Sales</span>
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-900">
                {summary.completedOrdersCount}
              </span>
              <span className="text-xs text-gray-500">delivered</span>
            </div>
            <div className="text-[11px] text-emerald-600 font-medium">
              High fulfillment reliability
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase flex items-center space-x-1">
              <TrendingUp size={14} className="text-amber-600" />
              <span>Total Revenue</span>
            </span>
            <div className="flex items-baseline space-x-1">
              <span className="text-xs text-gray-500 font-bold">Rs.</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                {summary.totalRevenue.toLocaleString()}
              </span>
            </div>
            <div className="text-[11px] text-gray-400">
              Net value of active orders
            </div>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex border-b border-gray-200 gap-6">
          <button
            onClick={() => setActiveTab('listings')}
            className={`pb-3 text-sm font-bold border-b-2 flex items-center space-x-2 transition ${
              activeTab === 'listings'
                ? 'border-emerald-700 text-emerald-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Package size={17} />
            <span>My Crop Listings ({listings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm font-bold border-b-2 flex items-center space-x-2 transition ${
              activeTab === 'orders'
                ? 'border-emerald-700 text-emerald-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <ShoppingBasket size={17} />
            <span>Received Orders ({orders.length})</span>
          </button>
        </div>

        {/* LISTINGS TAB CONTENT */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            {/* Filter pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-gray-200">
              <div className="flex flex-wrap gap-2">
                {['all', 'available', 'hidden', 'sold'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setListingFilter(status)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition ${
                      listingFilter === status
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <span className="text-xs text-gray-500 font-medium">
                Showing {filteredListings.length} of {listings.length} crops
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white rounded-2xl p-4 border border-gray-200 animate-pulse space-y-3">
                    <div className="h-44 bg-gray-200 rounded-xl"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
                <Sprout size={36} className="mx-auto text-emerald-600" />
                <h3 className="text-base font-bold text-gray-800">No crop listings found</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  {listingFilter === 'all'
                    ? 'You have not added any crops yet. Click "Add New Crop" above to start selling.'
                    : `No crops found with status "${listingFilter}".`}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((crop) => (
                  <article
                    key={crop._id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition"
                  >
                    <div>
                      {/* Crop Image */}
                      <div className="relative h-48 bg-emerald-50 overflow-hidden">
                        <img
                          src={crop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'}
                          alt={crop.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 bg-emerald-950/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {crop.category}
                        </span>
                        <span
                          className={`absolute top-2.5 right-2.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize shadow-sm ${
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

                      {/* Details */}
                      <div className="p-4 space-y-2">
                        <h3 className="text-base font-bold text-gray-900">{crop.name}</h3>
                        <p className="text-xs text-gray-500 flex items-center space-x-1">
                          <MapPin size={13} className="text-emerald-700" />
                          <span>{crop.location}</span>
                        </p>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {crop.description || 'Fresh harvest ready for direct dispatch.'}
                        </p>

                        <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                          <div>
                            <span className="text-[10px] text-gray-400 block uppercase font-semibold">Stock</span>
                            <span className="text-sm font-bold text-gray-800">
                              {crop.quantity} {crop.unit}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-gray-400 block uppercase font-semibold">Price</span>
                            <span className="text-base font-extrabold text-emerald-800">
                              Rs. {crop.pricePerUnit} <small className="text-xs text-gray-500 font-normal">/{crop.unit}</small>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleVisibility(crop._id)}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1 ${
                          crop.status === 'hidden'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                        title={crop.status === 'hidden' ? 'Make listing public' : 'Hide from buyers'}
                      >
                        {crop.status === 'hidden' ? <Eye size={14} /> : <EyeOff size={14} />}
                        <span>{crop.status === 'hidden' ? 'Unhide' : 'Hide'}</span>
                      </button>

                      <button
                        onClick={() => openEditModal(crop)}
                        className="py-1.5 px-3 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        title="Edit crop details"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteListing(crop._id)}
                        className="py-1.5 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition flex items-center"
                        title="Delete listing"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ORDERS TAB CONTENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {loading ? (
              <div className="bg-white rounded-2xl p-8 text-center text-gray-500 animate-pulse">
                Loading orders from buyers...
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
                <ShoppingBasket size={36} className="mx-auto text-emerald-600" />
                <h3 className="text-base font-bold text-gray-800">No orders received yet</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  When buyers purchase your listed crops, orders will show up here for you to confirm and ship.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start space-x-4">
                      <img
                        src={order.crop?.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80'}
                        alt="Crop"
                        className="w-16 h-16 rounded-xl object-cover bg-emerald-50 border border-gray-200 flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-gray-900 text-sm sm:text-base">
                            {order.crop?.name || 'Crop Listing'}
                          </h4>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                              order.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.status === 'shipped'
                                ? 'bg-blue-100 text-blue-800'
                                : order.status === 'confirmed'
                                ? 'bg-purple-100 text-purple-800'
                                : order.status === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <p className="text-xs text-gray-600">
                          Buyer: <strong>{order.buyer?.name || 'Customer'}</strong> ({order.buyer?.phone || 'No phone'})
                        </p>
                        <p className="text-xs text-gray-500">
                          Delivery: {order.deliveryAddress || 'Standard Delivery'}
                        </p>
                        {order.notes && (
                          <p className="text-xs text-amber-700 italic">
                            Note: "{order.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col items-end justify-between w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 gap-3">
                      <div className="text-left md:text-right">
                        <span className="text-xs text-gray-500 block">
                          {order.quantity} units × Rs. {order.crop?.pricePerUnit || 0}
                        </span>
                        <span className="text-lg font-extrabold text-emerald-800">
                          Rs. {order.total}
                        </span>
                      </div>

                      {/* Status Action Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'confirmed')}
                            className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition"
                          >
                            Confirm
                          </button>
                        )}
                        {(order.status === 'pending' || order.status === 'confirmed') && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'shipped')}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition"
                          >
                            Mark Shipped
                          </button>
                        )}
                        {order.status === 'shipped' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'completed')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                          >
                            Mark Delivered
                          </button>
                        )}
                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                          <button
                            onClick={() => {
                              if (window.confirm('Cancelling will automatically restore crop stock. Continue?')) {
                                handleUpdateOrderStatus(order._id, 'cancelled');
                              }
                            }}
                            className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-lg transition"
                            title="Cancel order and restore stock"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ADD / EDIT CROP MODAL */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-gray-900">
                {showAddModal ? 'Add New Crop Listing' : 'Edit Crop Listing'}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                }}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={showAddModal ? handleAddCrop : handleEditCrop} className="space-y-4 text-xs">
              
              <div>
                <label className="block font-semibold text-gray-700 uppercase mb-1">Crop Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Traditional Suwandel Red Rice"
                  value={cropForm.name}
                  onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Category</label>
                  <select
                    value={cropForm.category}
                    onChange={(e) => setCropForm({ ...cropForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Grains">Grains</option>
                    <option value="Spices">Spices</option>
                    <option value="Tubers">Tubers</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Status</label>
                  <select
                    value={cropForm.status}
                    onChange={(e) => setCropForm({ ...cropForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                  >
                    <option value="available">Available</option>
                    <option value="hidden">Hidden</option>
                    <option value="sold">Sold Out</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="100"
                    value={cropForm.quantity}
                    onChange={(e) => setCropForm({ ...cropForm, quantity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Unit</label>
                  <select
                    value={cropForm.unit}
                    onChange={(e) => setCropForm({ ...cropForm, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="bunches">bunches</option>
                    <option value="crates">crates</option>
                    <option value="bags">bags</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Price / Unit (Rs.)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="250"
                    value={cropForm.pricePerUnit}
                    onChange={(e) => setCropForm({ ...cropForm, pricePerUnit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Nuwara Eliya"
                    value={cropForm.location}
                    onChange={(e) => setCropForm({ ...cropForm, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 uppercase mb-1">Harvest Date</label>
                  <input
                    type="date"
                    value={cropForm.harvestDate}
                    onChange={(e) => setCropForm({ ...cropForm, harvestDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo Input (Upload or Presets or URL) */}
              <div>
                <label className="block font-semibold text-gray-700 uppercase mb-1">Crop Photo</label>
                
                {/* Upload File Button */}
                <div className="flex items-center space-x-2 mb-2">
                  <label className="cursor-pointer py-1.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg border border-emerald-300 font-semibold flex items-center space-x-1.5">
                    <Upload size={14} />
                    <span>Upload Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                  <span className="text-gray-400">or paste URL below:</span>
                </div>

                <input
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={cropForm.image}
                  onChange={(e) => setCropForm({ ...cropForm, image: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />

                {/* Preset Photo Pills */}
                <div className="mt-2">
                  <span className="text-[10px] text-gray-500 block mb-1">Or choose a quick preset:</span>
                  <div className="flex flex-wrap gap-1">
                    {PRESET_PHOTOS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setCropForm({ ...cropForm, image: p.url })}
                        className="px-2 py-0.5 bg-gray-100 hover:bg-emerald-100 hover:text-emerald-800 rounded text-[11px] text-gray-600 border border-gray-200"
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Photo Preview */}
                {cropForm.image && (
                  <div className="mt-2 relative w-full h-32 bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                    <img
                      src={cropForm.image}
                      alt="Crop Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Details regarding pesticide-free farming, packaging, or special variety..."
                  value={cropForm.description}
                  onChange={(e) => setCropForm({ ...cropForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                  }}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  <span>{showAddModal ? 'Publish Listing' : 'Save Changes'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
