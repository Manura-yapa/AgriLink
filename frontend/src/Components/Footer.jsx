import { Sprout, Heart, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-300 border-t border-emerald-900 mt-auto">
      {/* Feature Highlights Bar */}
      <div className="border-b border-emerald-900/60 bg-emerald-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div className="flex items-center space-x-3">
            <span className="p-2.5 bg-emerald-800/80 rounded-xl text-emerald-200">
              <Sprout size={20} />
            </span>
            <div>
              <strong className="block text-white">Direct Trade</strong>
              <small className="text-emerald-400">100% direct farmer to buyer</small>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="p-2.5 bg-emerald-800/80 rounded-xl text-emerald-200">
              <ShieldCheck size={20} />
            </span>
            <div>
              <strong className="block text-white">Zero Oversell</strong>
              <small className="text-emerald-400">Atomic real-time stock control</small>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="p-2.5 bg-emerald-800/80 rounded-xl text-emerald-200">
              <Truck size={20} />
            </span>
            <div>
              <strong className="block text-white">Island-wide Reach</strong>
              <small className="text-emerald-400">Connecting local districts</small>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="p-2.5 bg-emerald-800/80 rounded-xl text-emerald-200">
              <RefreshCw size={20} />
            </span>
            <div>
              <strong className="block text-white">Stock Restoration</strong>
              <small className="text-emerald-400">Cancelled orders auto-restocked</small>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2 text-white font-bold text-xl mb-3">
              <Sprout className="h-6 w-6 text-emerald-400" />
              <span>AgriLink</span>
            </div>
            <p className="text-sm text-emerald-400 leading-relaxed max-w-sm">
              Empowering Sri Lankan agriculture by connecting passionate farmers directly to buyers, 
              eliminating exploitative intermediaries, and fostering sustainable trade.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-white transition">Home Overview</a></li>
              <li><a href="/buyer" className="hover:text-white transition">Fresh Marketplace</a></li>
              <li><a href="/farmer" className="hover:text-white transition">Farmer Dashboard</a></li>
              <li><a href="/login" className="hover:text-white transition">Sign In or Register</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
              DevOps & Academic Project
            </h4>
            <p className="text-xs text-emerald-400 leading-relaxed">
              AgriLink is built as a complete enterprise platform featuring full stack MERN architecture, 
              Docker containerization, atomic concurrency inventory control, and automated CI/CD pipeline integration.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-emerald-900/70 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-400">
          <p>© {new Date().getFullYear()} AgriLink Platform. All rights reserved.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Cultivated with care for Sri Lankan farmers</span>
            <Heart size={13} className="text-red-400 fill-red-400" />
          </p>
        </div>
      </div>
    </footer>
  );
}
