import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Calendar, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data.stats)).catch(() => toast.error('Failed to load stats'));
    api.get('/doctors').then(({ data }) => setDoctors(data.doctors.filter(d => !d.isVerified))).catch(() => {});
  }, []);

  const verifyDoctor = async (id) => {
    try {
      await api.put(`/admin/doctors/${id}/verify`);
      toast.success('Doctor verified!');
      setDoctors(prev => prev.filter(d => d._id !== id));
    } catch { toast.error('Verification failed'); }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-10">
        <h1 className="font-display text-4xl text-white">Admin Dashboard</h1>
        <p className="text-gray-400 mt-1">System overview</p>
      </motion.div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Patients', value: stats.totalUsers, icon: <Users className="w-5 h-5 text-indigo-400" /> },
            { label: 'Total Doctors', value: stats.totalDoctors, icon: <UserCheck className="w-5 h-5 text-emerald-400" /> },
            { label: 'Appointments', value: stats.totalAppointments, icon: <Calendar className="w-5 h-5 text-blue-400" /> },
            { label: 'Pending', value: stats.pendingAppointments, icon: <AlertCircle className="w-5 h-5 text-yellow-400" /> },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5">
              <div className="mb-3">{s.icon}</div>
              <div className="text-3xl font-bold text-white">{s.value}</div>
              <div className="text-gray-400 text-sm">{s.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Chart */}
      {stats?.recentAppointments?.length > 0 && (
        <div className="glass-card p-6 mb-10">
          <h2 className="font-display text-xl text-white mb-4">Appointments (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.recentAppointments}>
              <XAxis dataKey="_id" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(30,27,75,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Pending doctor verifications */}
      {doctors.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-display text-xl text-white mb-4">Pending Doctor Verifications</h2>
          <div className="space-y-3">
            {doctors.map(doc => (
              <div key={doc._id} className="flex items-center justify-between glass p-4 rounded-xl">
                <div>
                  <p className="font-semibold text-white">{doc.user?.name}</p>
                  <p className="text-gray-400 text-sm">{doc.specialization} · {doc.hospital}</p>
                </div>
                <button onClick={() => verifyDoctor(doc._id)} className="btn-primary py-2 px-4 text-sm">Verify</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}