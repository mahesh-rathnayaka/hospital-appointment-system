import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, CheckCircle, XCircle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { format } from 'date-fns';
import { io } from 'socket.io-client';

const statusColors = {
  pending: 'text-yellow-400 bg-yellow-400/10',
  confirmed: 'text-emerald-400 bg-emerald-400/10',
  completed: 'text-blue-400 bg-blue-400/10',
  cancelled: 'text-red-400 bg-red-400/10',
};

export default function PatientDashboard() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/my');
      setAppointments(data.appointments);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchAppointments();
    // Socket disabled on Vercel serverless
    if (import.meta.env.DEV) {
      const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
      socket.on('appointment-updated', () => fetchAppointments());
      return () => socket.disconnect();
    }
  }, []);
  const cancel = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch { toast.error('Could not cancel'); }
  };

  const upcoming = appointments.filter(a => new Date(a.date) >= new Date() && a.status !== 'cancelled');
  const past = appointments.filter(a => new Date(a.date) < new Date() || a.status === 'completed');

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center mb-10">
        <div>
          <h1 className="font-display text-4xl text-white">My Health Hub</h1>
          <p className="text-gray-400 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link to="/doctors" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Book Appointment
        </Link>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total Booked', value: appointments.length, icon: <Calendar className="w-5 h-5" />, color: 'text-indigo-400' },
          { label: 'Upcoming', value: upcoming.length, icon: <Clock className="w-5 h-5" />, color: 'text-yellow-400' },
          { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, icon: <CheckCircle className="w-5 h-5" />, color: 'text-emerald-400' },
          { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, icon: <XCircle className="w-5 h-5" />, color: 'text-red-400' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="glass-card p-5">
            <div className={`${s.color} mb-3`}>{s.icon}</div>
            <div className="text-3xl font-bold text-white">{s.value}</div>
            <div className="text-gray-400 text-sm">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Upcoming Appointments */}
      <h2 className="font-display text-2xl text-white mb-4">Upcoming Appointments</h2>
      {loading ? (
        <div className="text-center text-gray-400 py-10">Loading...</div>
      ) : upcoming.length === 0 ? (
        <div className="glass-card p-8 text-center text-gray-400">
          No upcoming appointments. <Link to="/doctors" className="text-indigo-400">Book one now →</Link>
        </div>
      ) : (
        <div className="grid gap-4 mb-10">
          {upcoming.map((apt, i) => (
            <motion.div key={apt._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-xl">👨‍⚕️</div>
                <div>
                  <p className="font-semibold text-white">Dr. {apt.doctor?.user?.name}</p>
                  <p className="text-gray-400 text-sm">{apt.doctor?.specialization}</p>
                  <p className="text-indigo-300 text-sm">{format(new Date(apt.date), 'PPP')} at {apt.timeSlot}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[apt.status]}`}>{apt.status}</span>
                {apt.status === 'pending' && (
                  <button onClick={() => cancel(apt._id)} className="text-red-400 hover:text-red-300 text-sm px-3 py-1 glass rounded-lg transition-all">Cancel</button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}