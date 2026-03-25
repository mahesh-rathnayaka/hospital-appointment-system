import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, Calendar, Home } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const dashboardLink = user?.role === 'admin'
    ? '/dashboard/admin'
    : user?.role === 'doctor'
    ? '/dashboard/doctor'
    : '/dashboard/patient';

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass sticky top-0 z-40 px-6 py-4 flex items-center justify-between"
    >
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
          <span className="text-white font-bold text-sm">M</span>
        </div>
        <span className="font-display text-xl text-white">MedBook</span>
      </Link>

      <div className="flex items-center gap-2">
        <Link to="/" className="nav-link flex items-center gap-1 text-gray-300 hover:text-white px-3 py-2 rounded-lg transition-colors text-sm">
          <Home className="w-4 h-4" /> Home
        </Link>
        <Link to="/doctors" className="nav-link flex items-center gap-1 text-gray-300 hover:text-white px-3 py-2 rounded-lg transition-colors text-sm">
          <User className="w-4 h-4" /> Doctors
        </Link>

        {user ? (
          <>
            <Link to={dashboardLink} className="nav-link flex items-center gap-1 text-gray-300 hover:text-white px-3 py-2 rounded-lg transition-colors text-sm">
              <Calendar className="w-4 h-4" /> Dashboard
            </Link>
            <span className="text-gray-400 text-sm px-2">Hi, {user.name.split(' ')[0]}</span>
            <button onClick={handleLogout} className="flex items-center gap-1 text-red-400 hover:text-red-300 px-3 py-2 rounded-lg transition-colors text-sm">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-gray-300 hover:text-white px-3 py-2 rounded-lg transition-colors text-sm">Login</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </>
        )}
      </div>
    </motion.nav>
  );
}