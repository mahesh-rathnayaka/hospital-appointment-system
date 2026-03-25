import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Heart, Clock, Shield, Star, ArrowRight, Mic } from 'lucide-react';

const features = [
  { icon: <Heart className="w-6 h-6" />, title: 'Expert Doctors', desc: 'Connect with verified specialists across all fields.' },
  { icon: <Clock className="w-6 h-6" />, title: 'Instant Booking', desc: 'Book appointments in seconds, anytime, anywhere.' },
  { icon: <Shield className="w-6 h-6" />, title: 'Secure & Private', desc: 'Your medical data is encrypted and fully protected.' },
  { icon: <Star className="w-6 h-6" />, title: 'Top Rated', desc: 'Real reviews from real patients, always transparent.' },
];

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated background orbs */}
      <div className="orb w-96 h-96 bg-indigo-500 top-10 left-10" style={{ animationDelay: '0s' }} />
      <div className="orb w-64 h-64 bg-purple-500 top-40 right-20" style={{ animationDelay: '2s' }} />
      <div className="orb w-72 h-72 bg-emerald-500 bottom-20 left-1/3" style={{ animationDelay: '4s' }} />

      {/* Hero */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block glass px-4 py-2 rounded-full text-sm text-indigo-300 mb-6">
            🏥 Sri Lanka's Modern Health Platform
          </span>
          <h1 className="font-display text-6xl md:text-8xl text-white mb-6 leading-none">
            Your Health,<br />
            <span className="gradient-text">Simplified.</span>
          </h1>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto mb-10">
            Book appointments with top doctors instantly. Real-time confirmations, voice navigation, and a seamless experience from first click to consultation.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/doctors" className="btn-primary flex items-center gap-2">
              Find a Doctor <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/register" className="glass px-7 py-3 rounded-xl text-white hover:bg-white/10 transition-all flex items-center gap-2">
              <Mic className="w-4 h-4 text-indigo-400" /> Try Voice Nav
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="grid grid-cols-3 gap-6 max-w-md mx-auto mt-16"
        >
          {[['500+', 'Doctors'], ['10K+', 'Patients'], ['4.9★', 'Rating']].map(([num, label]) => (
            <div key={label} className="glass-card p-4 text-center">
              <div className="text-2xl font-bold gradient-text">{num}</div>
              <div className="text-gray-400 text-sm">{label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Features */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 pb-24">
        <h2 className="font-display text-4xl text-center text-white mb-12">Why choose MedBook?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="glass-card p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}