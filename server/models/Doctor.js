const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  qualification: [String],
  experience: { type: Number, default: 0 },
  consultationFee: { type: Number, required: true },
  hospital: { type: String, required: true },
  bio: { type: String, maxlength: 500 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  availableDays: [{ type: String, enum: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] }],
  availableTime: {
    start: { type: String, default: '09:00' },
    end: { type: String, default: '17:00' }
  },
  slotDuration: { type: Number, default: 30 } // minutes
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);