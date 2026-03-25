import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, MapPin } from 'lucide-react';
import api from '../api/axios';
import BookAppointment from '../components/patient/BookAppointment';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/doctors').then(({ data }) => setDoctors(data.doctors));
  }, []);

  const filtered = doctors.filter(d =>
    d.user?.name?.toLowerCase().includes(search.toLowerCase()) &&
    (specialization === '' || d.specialization === specialization)
  );

  const specializations = [...new Set(doctors.map(d => d.specialization))];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="font-display text-4xl text-white">Find a Doctor</h1>
        <p className="text-gray-400 mt-1">Browse verified specialists</p>
      </motion.div>

      {/* Search & Filter */}
      <div className="flex gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input className="glass-input pl-10" placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="glass-input w-52" value={specialization} onChange={e => setSpecialization(e.target.value)}>
          <option value="">All specializations</option>
          {specializations.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Doctor Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((doc, i) => (
          <motion.div key={doc._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-3xl">👨‍⚕️</div>
              <div>
                <h3 className="font-semibold text-white">Dr. {doc.user?.name}</h3>
                <p className="text-indigo-300 text-sm">{doc.specialization}</p>
                <div className="flex items-center gap-1 text-yellow-400 text-xs mt-1">
                  <Star className="w-3 h-3 fill-yellow-400" /> {doc.rating || '4.8'}
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-400 mb-4">
              <div className="flex items-center gap-2"><MapPin className="w-3 h-3" /> {doc.hospital}</div>
              <div>Experience: {doc.experience} years</div>
              <div className="text-emerald-400 font-medium">LKR {doc.consultationFee?.toLocaleString()}</div>
            </div>
            <button onClick={() => setSelected(doc)} className="btn-primary w-full text-sm py-2">Book Appointment</button>
          </motion.div>
        ))}
      </div>

      {selected && <BookAppointment doctor={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}