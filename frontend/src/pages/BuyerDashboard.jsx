import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBasket,
  Search,
  MapPin,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  RotateCcw
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains', 'Spices', 'Tubers'];

export default function BuyerDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('marketplace'); // 'marketplace' | 'orders'

  // Marketplace listings state
  const [crops, setCrops] = useState([]);
  const [loadingCrops, setLoadingCrops] = useState(true);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Modals state
  const [selectedCrop, setSelectedCrop] = useState(null); // for View Details modal
  const [orderCrop, setOrderCrop] = useState(null); // for Place Order modal
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Global Notifications
  const [notification, setNotification] = useState({ text: '', type: '' });

  const showNotification = (text, type = 'success') => {
    setNotification({ text, type });
    setTimeout(() => setNotification({ text: '', type: '' }), 5000);
  };

  // Fetch available crops with filters
  const fetchCrops = async () => {
    setLoadingCrops(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
      if (sortBy) params.append('sort', sortBy);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const res = await fetch(`${API_BASE_URL}/api/crops?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCrops(data);
      } else {
        throw new Error('Failed to load marketplace');
      }
    } catch {
      showNotification('Unable to load crops from server', 'error');
    } finally {
      setLoadingCrops(false);
    }
  };

  // Fetch buyer order history
  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setLoadingOrders(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch {
      console.error('Failed to load orders');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function loadCrops() {
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
        if (sortBy) params.append('sort', sortBy);
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);

        const res = await fetch(`${API_BASE_URL}/api/crops?${params.toString()}`);
        if (res.ok && !ignore) {
          const data = await res.json();
          setCrops(data);
        }
      } catch {
        if (!ignore) showNotification('Unable to load crops from server', 'error');
      } finally {
        if (!ignore) setLoadingCrops(false);
      }
    }
    loadCrops();
    return () => { ignore = true; };
  }, [searchQuery, selectedCategory, sortBy, minPrice, maxPrice]);

  useEffect(() => {
    if (activeTab !== 'orders') return;
    let ignore = false;
    async function loadOrders() {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok && !ignore) {
          const data = await res.json();
          setOrders(data);
        }
      } catch {
        console.error('Failed to load orders');
      } finally {
        if (!ignore) setLoadingOrders(false);
      }
    }
    loadOrders();
    return () => { ignore = true; };
  }, [activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCrops();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('newest');
    setMinPrice('');
    setMaxPrice('');
    setTimeout(fetchCrops, 50);
  };

  // Open Order Modal
  const openOrderModal = (crop) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setOrderCrop(crop);
    setOrderQuantity(1);
    setDeliveryAddress('');
    setOrderNotes('');
  };

  // Submit Order with atomic validation
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    if (orderQuantity > orderCrop.quantity) {
      showNotification(`Order quantity cannot exceed available stock (${orderCrop.quantity} ${orderCrop.unit})`, 'error');
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cropId: orderCrop._id,
          quantity: orderQuantity,
          deliveryAddress,
          notes: orderNotes
        })
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(`Order placed successfully for ${orderQuantity} ${orderCrop.unit} of ${orderCrop.name}! Stock guaranteed.`);
        setOrderCrop(null);
        fetchCrops();
        fetchOrders();
      } else {
        showNotification(data.message || 'Failed to place order. Crop stock may have changed.', 'error');
      }
    } catch {
      showNotification('Server connection error while placing order', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  // Cancel Order & Restore Stock
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? Reserved stock will be restored immediately.')) {
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification('Order cancelled successfully and stock restored to inventory!');
        fetchOrders();
        fetchCrops();
      } else {
        showNotification(data.message || 'Unable to cancel order', 'error');
      }
    } catch {
      showNotification('Server error while cancelling order', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Top Header Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-800">
              <ShoppingBasket size={30} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                DIRECT MARKETPLACE
              </span>
              <h1 className="text-2xl font-extrabold text-gray-900">
                Fresh Produce from Sri Lankan Farms
              </h1>
              <p className="text-xs text-gray-500">
                Buy direct from local growers with atomic zero-oversell stock protection.
              </p>
            </div>
          </div>

          {/* Navigation Pill Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'marketplace'
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Marketplace
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === 'orders'
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>My Orders</span>
              {orders.length > 0 && (
                <span className="px-1.5 py-0.2 bg-emerald-700 text-white rounded-full text-[10px]">
                  {orders.length}
                </span>
              )}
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

        {/* MARKETPLACE TAB */}
        {activeTab === 'marketplace' && (
          <div className="space-y-6">

            {/* Filter and Search Bar */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
              
              {/* Search + Price Filters */}
              <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 relative">
                  <input
                    type="text"
                    placeholder="Search crop name, location, or farmer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                  <Search size={16} className="absolute left-3 top-3 text-gray-400" />
                </div>

                <div className="md:col-span-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min Price (Rs.)"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Max Price (Rs.)"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2 flex space-x-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold transition flex items-center justify-center space-x-1"
                  >
                    <span>Search</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition"
                    title="Reset filters"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              </form>

              {/* Category Pills & Sort dropdown */}
              <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-gray-400 uppercase mr-1">Category:</span>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                        selectedCategory === cat
                          ? 'bg-emerald-700 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-gray-400 uppercase">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-2.5 py-1 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  >
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="quantity_desc">Available Stock: High</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Produce Grid */}
            {loadingCrops ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="bg-white rounded-2xl border border-gray-200 p-4 animate-pulse space-y-3">
                    <div className="h-44 bg-gray-200 rounded-xl"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : crops.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-md mx-auto space-y-3">
                <ShoppingBasket size={36} className="mx-auto text-emerald-600" />
                <h3 className="text-base font-bold text-gray-800">No crops matched your filters</h3>
                <p className="text-xs text-gray-500">
                  Try adjusting your search keywords, price range, or category filter to discover available harvest produce.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {crops.map((crop) => (
                  <article
                    key={crop._id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition"
                  >
                    <div>
                      {/* Crop Image */}
                      <div className="relative h-44 bg-emerald-50 overflow-hidden">
                        <img
                          src={crop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'}
                          alt={crop.name}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                          loading="lazy"
                        />
                        <span className="absolute top-2.5 left-2.5 bg-emerald-950/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {crop.category}
                        </span>
                        <span
                          className={`absolute top-2.5 right-2.5 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            crop.quantity > 0
                              ? 'bg-emerald-600 text-white'
                              : 'bg-red-600 text-white'
                          }`}
                        >
                          {crop.quantity > 0 ? `${crop.quantity} ${crop.unit} left` : 'Sold Out'}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="p-4 space-y-2">
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base line-clamp-1">
                          {crop.name}
                        </h3>

                        <p className="text-xs text-gray-500 flex items-center space-x-1">
                          <MapPin size={13} className="text-emerald-700 flex-shrink-0" />
                          <span className="truncate">{crop.location}</span>
                        </p>

                        <p className="text-xs text-gray-500 flex items-center space-x-1">
                          <User size={13} className="text-emerald-700 flex-shrink-0" />
                          <span className="truncate">Farmer: {crop.farmer?.name || 'Local Farmer'}</span>
                        </p>

                        <p className="text-xs text-gray-600 line-clamp-2 mt-1">
                          {crop.description || 'Fresh harvest ready for direct purchase.'}
                        </p>
                      </div>
                    </div>

                    {/* Footer / Order Buttons */}
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-gray-400 block uppercase font-semibold">Price</span>
                        <span className="text-base font-extrabold text-emerald-800">
                          Rs. {crop.pricePerUnit}
                          <small className="text-xs font-normal text-gray-500"> /{crop.unit}</small>
                        </span>
                      </div>

                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => setSelectedCrop(crop)}
                          className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold transition"
                          title="View Details"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => openOrderModal(crop)}
                          disabled={crop.quantity <= 0}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Order
                        </button>
                      </div>
                    </div>

                  </article>
                ))}
              </div>
            )}

          </div>
        )}

        {/* MY ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {loadingOrders ? (
              <div className="bg-white rounded-2xl p-8 text-center text-gray-500 animate-pulse">
                Loading your order history...
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
                <ShoppingBasket size={36} className="mx-auto text-emerald-600" />
                <h3 className="text-base font-bold text-gray-800">No orders placed yet</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Browse the marketplace to find fresh produce and place your direct order with guaranteed inventory.
                </p>
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold"
                >
                  Browse Marketplace
                </button>
              </div>
            ) : (
              <div className="space-y-4">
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
                          Farmer: <strong>{order.farmer?.name || 'Local Farmer'}</strong> ({order.farmer?.phone || 'No phone provided'})
                        </p>
                        <p className="text-xs text-gray-500">
                          Delivery to: {order.deliveryAddress || 'Standard address'}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          Ordered on: {new Date(order.createdAt).toLocaleDateString()}
                        </p>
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

                      {/* Cancel Order Action */}
                      {(order.status === 'pending' || order.status === 'confirmed') && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-lg transition"
                          title="Cancel order and return stock"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* VIEW CROP DETAILS MODAL */}
      {selectedCrop && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl my-8">
            <div className="relative h-56 bg-emerald-900">
              <img
                src={selectedCrop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'}
                alt={selectedCrop.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedCrop(null)}
                className="absolute top-3 right-3 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full transition"
              >
                <X size={18} />
              </button>
              <span className="absolute bottom-3 left-3 bg-emerald-950/90 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {selectedCrop.category}
              </span>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedCrop.name}</h3>
                <p className="text-xs text-emerald-700 font-semibold mt-1">
                  Rs. {selectedCrop.pricePerUnit} per {selectedCrop.unit}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl text-xs text-gray-700">
                <div>
                  <span className="text-gray-400 block font-semibold uppercase text-[10px]">Location</span>
                  <span className="font-bold">{selectedCrop.location}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold uppercase text-[10px]">Stock Available</span>
                  <span className="font-bold">{selectedCrop.quantity} {selectedCrop.unit}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold uppercase text-[10px]">Farmer</span>
                  <span className="font-bold">{selectedCrop.farmer?.name || 'Local Farmer'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold uppercase text-[10px]">Harvest Date</span>
                  <span className="font-bold">
                    {selectedCrop.harvestDate ? new Date(selectedCrop.harvestDate).toLocaleDateString() : 'Fresh'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-1">About this produce</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {selectedCrop.description || 'Pesticide-free fresh harvest produce ready for direct consumption.'}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedCrop(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const c = selectedCrop;
                    setSelectedCrop(null);
                    openOrderModal(c);
                  }}
                  disabled={selectedCrop.quantity <= 0}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition disabled:opacity-40"
                >
                  Order Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PLACE ORDER MODAL */}
      {orderCrop && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                <ShoppingBasket size={18} className="text-emerald-700" />
                <span>Place Direct Farm Order</span>
              </h3>
              <button onClick={() => setOrderCrop(null)} className="text-gray-400 hover:text-gray-700">
                <X size={18} />
              </button>
            </div>

            {/* Summary */}
            <div className="flex items-center space-x-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <img
                src={orderCrop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80'}
                alt="Crop"
                className="w-14 h-14 rounded-lg object-cover bg-white"
              />
              <div className="text-xs">
                <h4 className="font-bold text-gray-900">{orderCrop.name}</h4>
                <p className="text-gray-600">Rs. {orderCrop.pricePerUnit} / {orderCrop.unit}</p>
                <p className="text-emerald-800 font-semibold">Available Stock: {orderCrop.quantity} {orderCrop.unit}</p>
              </div>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
              
              {/* Quantity selector */}
              <div>
                <label className="block font-semibold text-gray-700 uppercase mb-1">
                  Order Quantity ({orderCrop.unit})
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setOrderQuantity(Math.max(1, orderQuantity - 1))}
                    className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-base text-gray-800"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={orderCrop.quantity}
                    required
                    value={orderQuantity}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val > 0) setOrderQuantity(Math.min(val, orderCrop.quantity));
                    }}
                    className="flex-1 py-1.5 px-3 border border-gray-300 rounded-lg text-center font-bold text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setOrderQuantity(Math.min(orderCrop.quantity, orderQuantity + 1))}
                    className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-base text-gray-800"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block font-semibold text-gray-700 uppercase mb-1">Delivery Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. No. 45, Flower Road, Colombo 07"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block font-semibold text-gray-700 uppercase mb-1">Notes for Farmer</label>
                <input
                  type="text"
                  placeholder="e.g. Please deliver before noon"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              {/* Total Price Display */}
              <div className="p-3 bg-gray-50 rounded-xl flex items-center justify-between border border-gray-200">
                <span className="text-xs font-bold text-gray-600 uppercase">Estimated Total:</span>
                <span className="text-xl font-extrabold text-emerald-800">
                  Rs. {(orderQuantity * orderCrop.pricePerUnit).toLocaleString()}
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setOrderCrop(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition flex items-center space-x-2 disabled:opacity-50"
                >
                  {submittingOrder && <Loader2 size={14} className="animate-spin" />}
                  <span>{submittingOrder ? 'Placing Order...' : 'Confirm Order'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
