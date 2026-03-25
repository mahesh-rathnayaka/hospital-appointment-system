import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '../store/useAuthStore';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', phone: '' });
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(form);
      toast.success('Account created!');
      navigate(user.role === 'doctor' ? '/dashboard/doctor' : '/dashboard/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const update = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="orb w-72 h-72 bg-emerald-600 top-10 left-10" />
      <div className="orb w-64 h-64 bg-indigo-600 bottom-10 right-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl text-white">Create Account</h1>
          <p className="text-gray-400 mt-2">Join MedBook today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'name', label: 'Full Name', type: 'text', ph: 'John Doe' },
            { key: 'email', label: 'Email', type: 'email', ph: 'you@example.com' },
            { key: 'phone', label: 'Phone', type: 'tel', ph: '+94 77 123 4567' },
            { key: 'password', label: 'Password', type: 'password', ph: 'Min 6 characters' },
          ].map(({ key, label, type, ph }) => (
            <div key={key}>
              <label className="block text-sm text-gray-300 mb-1">{label}</label>
              <input type={type} required className="glass-input" placeholder={ph} value={form[key]} onChange={update(key)} />
            </div>
          ))}

          <div>
            <label className="block text-sm text-gray-300 mb-1">Role</label>
            <select value={form.role} onChange={update('role')} className="glass-input">
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>

          {form.role === 'doctor' && (
            <>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Specialization</label>
                <input type="text" required className="glass-input" placeholder="Cardiologist" value={form.specialization || ''} onChange={update('specialization')} />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Consultation Fee ($)</label>
                <input type="number" required className="glass-input" placeholder="50" value={form.consultationFee || ''} onChange={update('consultationFee')} />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Hospital</label>
                <input type="text" required className="glass-input" placeholder="City Hospital" value={form.hospital || ''} onChange={update('hospital')} />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Already have an account? <Link to="/login" className="text-indigo-400 hover:text-indigo-300">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}