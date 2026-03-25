import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { format } from 'date-fns';

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    api.get('/appointments/doctor')
      .then(({ data }) => setAppointments(data.appointments))
      .catch(() => toast.error('Failed to load appointments'));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status, notes });
      toast.success(`Status updated to ${status}`);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
      setSelected(null);
    } catch { toast.error('Update failed'); }
  };

  const todayApts = appointments.filter(a => format(new Date(a.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd'));

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-10">
        <h1 className="font-display text-4xl text-white">Doctor Dashboard</h1>
        <p className="text-gray-400 mt-1">Dr. {user?.name}</p>
      </motion.div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: "Today's Appointments", value: todayApts.length, icon: <Calendar className="w-5 h-5 text-indigo-400" /> },
          { label: 'Total Patients', value: new Set(appointments.map(a => a.patient?._id)).size, icon: <Users className="w-5 h-5 text-emerald-400" /> },
          { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, icon: <CheckCircle className="w-5 h-5 text-blue-400" /> },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5">
            <div className="mb-3">{s.icon}</div>
            <div className="text-3xl font-bold text-white">{s.value}</div>
            <div className="text-gray-400 text-sm">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <h2 className="font-display text-2xl text-white mb-4">All Appointments</h2>
      <div className="space-y-3">
        {appointments.map((apt, i) => (
          <motion.div key={apt._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="glass-card p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
                {apt.patient?.name?.[0]}
              </div>
              <div>
                <p className="font-semibold text-white">{apt.patient?.name}</p>
                <p className="text-gray-400 text-sm">{format(new Date(apt.date), 'PPP')} · {apt.timeSlot}</p>
                <p className="text-gray-500 text-xs">{apt.reason}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-3 py-1 rounded-full ${apt.status === 'confirmed' ? 'bg-emerald-400/10 text-emerald-400' : apt.status === 'pending' ? 'bg-yellow-400/10 text-yellow-400' : 'bg-gray-400/10 text-gray-400'}`}>
                {apt.status}
              </span>
              {(apt.status === 'pending' || apt.status === 'confirmed') && (
                <button onClick={() => setSelected(apt)} className="glass px-3 py-1 text-indigo-300 text-xs rounded-lg hover:bg-white/10 transition-all">
                  Update
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Update Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass-card p-6 w-full max-w-md">
            <h3 className="font-display text-xl text-white mb-4">Update Appointment</h3>
            <p className="text-gray-400 text-sm mb-4">Patient: {selected.patient?.name}</p>
            <textarea
              className="glass-input mb-4 h-24 resize-none"
              placeholder="Add notes or prescription..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
            <div className="flex gap-2">
              {['confirmed', 'completed', 'cancelled'].map(s => (
                <button key={s} onClick={() => updateStatus(selected._id, s)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${s === 'completed' ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : s === 'cancelled' ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30'}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            <button onClick={() => setSelected(null)} className="w-full mt-3 text-gray-400 text-sm hover:text-white transition-colors">Close</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}