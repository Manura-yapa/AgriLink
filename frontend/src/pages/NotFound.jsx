import { Link } from 'react-router-dom';
import { Sprout, Home, ShoppingBasket } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-md w-full text-center space-y-6 bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-gray-200">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-700">
          <Sprout size={44} />
        </div>

        <div className="space-y-2">
          <span className="text-4xl font-extrabold text-emerald-800">404</span>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Page Not Found
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            The field you are looking for does not exist or has been moved to another location.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center space-x-2"
          >
            <Home size={16} />
            <span>Go to Home</span>
          </Link>

          <Link
            to="/buyer"
            className="w-full sm:w-auto px-4 py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold transition flex items-center justify-center space-x-2"
          >
            <ShoppingBasket size={16} />
            <span>Browse Produce</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
