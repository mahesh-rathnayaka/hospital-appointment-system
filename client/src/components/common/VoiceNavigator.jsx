import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff } from 'lucide-react';
import toast from 'react-hot-toast';

const commands = {
  'go home': '/',
  'go to home': '/',
  'login': '/login',
  'go to login': '/login',
  'register': '/register',
  'sign up': '/register',
  'my appointments': '/dashboard/patient',
  'patient dashboard': '/dashboard/patient',
  'doctor dashboard': '/dashboard/doctor',
  'admin': '/dashboard/admin',
  'find doctors': '/doctors',
  'book appointment': '/doctors',
};

export default function VoiceNavigator() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';

    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript.toLowerCase().trim();
      setTranscript(text);
      const route = Object.entries(commands).find(([cmd]) => text.includes(cmd));
      if (route) {
        toast.success(`Navigating to ${route[1]}`, { icon: '🎤' });
        navigate(route[1]);
      } else {
        toast(`I heard: "${text}" — no command matched`, { icon: '🎤' });
      }
      setListening(false);
    };

    recognition.onend = () => setListening(false);
    window.voiceRecognition = recognition;
  }, [navigate]);

  const toggle = () => {
    if (!window.voiceRecognition) {
      toast.error('Voice not supported in this browser');
      return;
    }
    if (listening) {
      window.voiceRecognition.stop();
      setListening(false);
    } else {
      window.voiceRecognition.start();
      setListening(true);
      toast('Listening...', { icon: '🎤', duration: 3000 });
    }
  };

  return (
    <button
      onClick={toggle}
      title="Voice Navigation"
      className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center transition-all ${
        listening ? 'bg-indigo-500 voice-active' : 'glass'
      }`}
    >
      {listening ? <Mic className="w-6 h-6 text-white" /> : <MicOff className="w-6 h-6 text-gray-300" />}
      {transcript && (
        <span className="absolute bottom-16 right-0 bg-black/80 text-white text-xs px-3 py-1 rounded-full whitespace-nowrap">
          {transcript}
        </span>
      )}
    </button>
  );
}