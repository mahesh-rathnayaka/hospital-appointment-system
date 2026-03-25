const Doctor = require('../models/Doctor');

// @route GET /api/doctors
exports.getAllDoctors = async (req, res, next) => {
  try {
    const { specialization, search, page = 1, limit = 10 } = req.query;
    // Removing 'isVerified: true' requirement so newly registered doctors show up for booking
    const query = {}; 
    if (specialization) query.specialization = new RegExp(specialization, 'i');

    const doctors = await Doctor.find(query)
      .populate('user', 'name email avatar')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ rating: -1 });

    const total = await Doctor.countDocuments(query);
    res.json({ success: true, doctors, total, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

// @route GET /api/doctors/:id/slots
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Generate slots
    const slots = [];
    const [startH, startM] = doctor.availableTime.start.split(':').map(Number);
    const [endH, endM] = doctor.availableTime.end.split(':').map(Number);
    let current = startH * 60 + startM;
    const end = endH * 60 + endM;
    while (current + doctor.slotDuration <= end) {
      const h = Math.floor(current / 60).toString().padStart(2, '0');
      const m = (current % 60).toString().padStart(2, '0');
      slots.push(`${h}:${m}`);
      current += doctor.slotDuration;
    }

    // Remove booked slots
    const { Appointment } = require('../models/Appointment') || require('../models/Appointment');
    const Appt = require('../models/Appointment');
    const booked = await Appt.find({ doctor: req.params.id, date: new Date(date), status: { $ne: 'cancelled' } }).select('timeSlot');
    const bookedSlots = booked.map(a => a.timeSlot);
    const available = slots.filter(s => !bookedSlots.includes(s));

    res.json({ success: true, slots: available });
  } catch (error) { next(error); }
};