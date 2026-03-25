import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Calendar, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import useAuthStore from '../../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';

export default function BookAppointment({ doctor, onClose }) {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [date, setDate] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'));
  const [slots, setSlots] = useState([]);
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [type, setType] = useState('in-person');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (date) {
      api.get(`/doctors/${doctor._id}/slots?date=${date}`)
        .then(({ data }) => setSlots(data.slots))
        .catch(() => setSlots([]));
    }
  }, [date, doctor._id]);

  const submit = async () => {
    if (!user) { toast.error('Please login first'); navigate('/login'); return; }
    if (!timeSlot || !reason) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      await api.post('/appointments', { doctorId: doctor._id, date, timeSlot, reason, type });
      toast.success('Appointment booked! Check your email.');
      onClose();
      navigate('/dashboard/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 w-full max-w-lg">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display text-2xl text-white">Book with Dr. {doctor.user?.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> Date</label>
            <input type="date" className="glass-input" value={date} min={format(addDays(new Date(), 1), 'yyyy-MM-dd')} onChange={e => setDate(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2 flex items-center gap-1"><Clock className="w-3 h-3" /> Available Slots</label>
            {slots.length === 0 ? (
              <p className="text-gray-500 text-sm">No slots available for this date.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {slots.map(s => (
                  <button key={s} onClick={() => setTimeSlot(s)}
                    className={`py-2 text-sm rounded-lg transition-all ${timeSlot === s ? 'bg-indigo-500 text-white' : 'glass text-gray-300 hover:bg-white/10'}`}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Consultation Type</label>
            <div className="grid grid-cols-2 gap-2">
              {['in-person', 'online'].map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={`py-2 text-sm rounded-lg capitalize transition-all ${type === t ? 'bg-indigo-500 text-white' : 'glass text-gray-300 hover:bg-white/10'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Reason for Visit</label>
            <textarea className="glass-input h-20 resize-none" placeholder="Describe your symptoms or reason..." value={reason} onChange={e => setReason(e.target.value)} />
          </div>

          <div className="glass p-3 rounded-xl text-sm">
            <span className="text-gray-400">Consultation fee: </span>
            <span className="text-emerald-400 font-bold">LKR {doctor.consultationFee?.toLocaleString()}</span>
          </div>

          <button onClick={submit} disabled={loading} className="btn-primary w-full">
            {loading ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}