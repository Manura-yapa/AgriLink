import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  ArrowRight,
  ShieldCheck,
  Truck,
  Leaf,
  Users,
  TrendingUp,
  MapPin,
  ChevronRight
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Landing() {
  const [featuredCrops, setFeaturedCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/crops?sort=newest`);
        if (res.ok) {
          const data = await res.json();
          setFeaturedCrops(data.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load featured crops:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCrops();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <section 
        className="relative bg-emerald-950 text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "linear-gradient(rgba(6, 78, 59, 0.88), rgba(6, 78, 59, 0.94)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80')"
        }}
      >
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-800/80 rounded-full text-emerald-200 text-xs sm:text-sm font-semibold tracking-wide border border-emerald-700">
            <Leaf size={15} className="text-emerald-300" />
            <span>Sri Lanka's Direct Farm-to-Market Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Fresh Produce Straight From <span className="text-emerald-300">Local Farmers</span>
          </h1>

          <p className="text-base sm:text-xl text-emerald-100 max-w-2xl mx-auto leading-relaxed">
            Eliminate unfair intermediaries. Buy fresh vegetables, grains, fruits, and spices directly 
            from Sri Lankan cultivators at fair prices with real-time stock protection.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/buyer"
              className="w-full sm:w-auto px-7 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl shadow-lg transition flex items-center justify-center space-x-2 text-base"
            >
              <span>Explore Marketplace</span>
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto px-7 py-3.5 bg-emerald-900/90 hover:bg-emerald-800 text-white font-semibold rounded-xl border border-emerald-600 transition flex items-center justify-center space-x-2 text-base"
            >
              <span>Start Selling as Farmer</span>
              <ChevronRight size={18} />
            </Link>
          </div>

          {/* Quick Metrics */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 text-center border-t border-emerald-800/70 mt-10">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">100%</p>
              <p className="text-xs sm:text-sm text-emerald-200">Direct Trade</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">0%</p>
              <p className="text-xs sm:text-sm text-emerald-200">Middleman Cuts</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">Atomic</p>
              <p className="text-xs sm:text-sm text-emerald-200">Inventory Lock</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">Island-wide</p>
              <p className="text-xs sm:text-sm text-emerald-200">All 25 Districts</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Crops Live Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider">
              FRESH FROM THE HARVEST
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
              Featured Produce on the Market
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Recently listed by verified farmers across Sri Lanka.
            </p>
          </div>

          <Link
            to="/buyer"
            className="inline-flex items-center space-x-1 text-sm font-bold text-emerald-700 hover:text-emerald-800"
          >
            <span>View All Produce</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 animate-pulse space-y-3">
                <div className="h-44 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : featuredCrops.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-md mx-auto space-y-3">
            <Sprout size={40} className="mx-auto text-emerald-600" />
            <h3 className="text-lg font-bold text-gray-800">No active listings right now</h3>
            <p className="text-sm text-gray-500">
              Be the first farmer to list your fresh harvest on AgriLink!
            </p>
            <Link
              to="/login"
              className="inline-block mt-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-semibold"
            >
              Post a Crop Listing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCrops.map((crop) => (
              <article
                key={crop._id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-200 overflow-hidden flex flex-col"
              >
                <div className="relative h-44 bg-emerald-50 overflow-hidden">
                  <img
                    src={crop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'}
                    alt={crop.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-emerald-900/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                    {crop.category}
                  </span>
                  <span className="absolute top-2.5 right-2.5 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm capitalize">
                    {crop.status}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base line-clamp-1">{crop.name}</h3>
                    <p className="text-xs text-gray-500 flex items-center space-x-1 mt-1">
                      <MapPin size={13} className="text-emerald-600" />
                      <span>{crop.location}</span>
                    </p>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                      {crop.description || 'Freshly harvested crop available directly from farmer.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase font-semibold">Price</span>
                      <span className="text-lg font-extrabold text-emerald-800">
                        Rs. {crop.pricePerUnit}
                        <small className="text-xs font-normal text-gray-500"> / {crop.unit}</small>
                      </span>
                    </div>

                    <Link
                      to="/buyer"
                      className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold rounded-lg transition"
                    >
                      Order
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Why AgriLink - Platform Value Pillars */}
      <section className="bg-emerald-900 text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-emerald-300 font-bold text-xs uppercase tracking-wider">
              FAIR, TRANSPARENT & RELIABLE
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold mt-1">
              Why Direct Agricultural Trade Matters
            </h2>
            <p className="text-emerald-200 text-sm sm:text-base mt-2">
              We leverage modern technology to protect farmers from exploitation and give buyers top quality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-emerald-800/60 border border-emerald-700/60 rounded-2xl p-6 space-y-3">
              <span className="p-3 bg-emerald-700 rounded-xl inline-block text-emerald-200">
                <Users size={24} />
              </span>
              <h3 className="text-lg font-bold text-white">Direct Connect</h3>
              <p className="text-sm text-emerald-200 leading-relaxed">
                Connect directly with the person who planted and harvested the crop. 
                Zero intermediary markups mean higher earnings for farmers and lower prices for buyers.
              </p>
            </div>

            <div className="bg-emerald-800/60 border border-emerald-700/60 rounded-2xl p-6 space-y-3">
              <span className="p-3 bg-emerald-700 rounded-xl inline-block text-emerald-200">
                <ShieldCheck size={24} />
              </span>
              <h3 className="text-lg font-bold text-white">Guaranteed Zero Oversell</h3>
              <p className="text-sm text-emerald-200 leading-relaxed">
                Engineered with atomic database locks. Even when hundreds of buyers order simultaneously, 
                stock is decremented with 100% precision so orders never exceed actual inventory.
              </p>
            </div>

            <div className="bg-emerald-800/60 border border-emerald-700/60 rounded-2xl p-6 space-y-3">
              <span className="p-3 bg-emerald-700 rounded-xl inline-block text-emerald-200">
                <TrendingUp size={24} />
              </span>
              <h3 className="text-lg font-bold text-white">Automated Restocking</h3>
              <p className="text-sm text-emerald-200 leading-relaxed">
                If an order is cancelled by the buyer or farmer, reserved stock is automatically and safely 
                restored back to the available inventory in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider">
            SIMPLE WORKFLOW
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
            How AgriLink Operates
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* For Farmers */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
            <div className="flex items-center space-x-3 border-b border-gray-100 pb-4">
              <span className="p-2 bg-emerald-100 rounded-lg text-emerald-800">
                <Sprout size={24} />
              </span>
              <div>
                <h3 className="text-xl font-bold text-gray-900">For Farmers</h3>
                <p className="text-xs text-gray-500">Sell your harvest on your own terms</p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex space-x-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">1</span>
                <p className="text-gray-700"><strong>Register an Account:</strong> Sign up as a verified farmer and fill in your local farm details.</p>
              </div>
              <div className="flex space-x-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">2</span>
                <p className="text-gray-700"><strong>Publish Produce:</strong> Upload photos, set price per unit, specify harvest date and quantity.</p>
              </div>
              <div className="flex space-x-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">3</span>
                <p className="text-gray-700"><strong>Fulfill Orders:</strong> Receive orders from verified buyers, track status, and dispatch fresh goods.</p>
              </div>
            </div>

            <Link
              to="/login"
              className="block text-center py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-semibold transition"
            >
              Register as Farmer
            </Link>
          </div>

          {/* For Buyers */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
            <div className="flex items-center space-x-3 border-b border-gray-100 pb-4">
              <span className="p-2 bg-emerald-100 rounded-lg text-emerald-800">
                <Truck size={24} />
              </span>
              <div>
                <h3 className="text-xl font-bold text-gray-900">For Buyers & Restaurants</h3>
                <p className="text-xs text-gray-500">Guaranteed fresh produce at wholesale rates</p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex space-x-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">1</span>
                <p className="text-gray-700"><strong>Search & Filter:</strong> Browse crops by category, location, harvest date, and price.</p>
              </div>
              <div className="flex space-x-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">2</span>
                <p className="text-gray-700"><strong>Place Guaranteed Order:</strong> Select quantity with atomic instant stock confirmation.</p>
              </div>
              <div className="flex space-x-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">3</span>
                <p className="text-gray-700"><strong>Track Order Progress:</strong> Follow order from pending to confirmed, shipped, and delivered.</p>
              </div>
            </div>

            <Link
              to="/buyer"
              className="block text-center py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold transition"
            >
              Start Browsing Crops
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="bg-emerald-950 text-white py-12 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Join AgriLink?</h2>
          <p className="text-emerald-200 text-sm sm:text-base">
            Start supporting local agriculture today with direct transparent transactions.
          </p>
          <div className="pt-2">
            <Link
              to="/login"
              className="inline-block px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl shadow-lg transition"
            >
              Create Your Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
