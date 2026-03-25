const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @route POST /api/appointments
exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, reason, type } = req.body;
    const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Check conflict
    const existing = await Appointment.findOne({ doctor: doctorId, date: new Date(date), timeSlot });
    if (existing) return res.status(400).json({ message: 'This slot is already booked' });

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date: new Date(date),
      timeSlot,
      reason,
      type: type || 'in-person',
      fee: doctor.consultationFee
    });

    await appointment.populate([
      { path: 'patient', select: 'name email' },
      { path: 'doctor', populate: { path: 'user', select: 'name' } }
    ]);

    // Real-time notification
    const io = req.app.get('io');
    io.emit('new-appointment', { appointment });

    // Email confirmation
    await sendEmail({
      to: req.user.email,
      subject: 'Appointment Confirmed — MedBook',
      html: `<h2>Appointment Confirmed</h2><p>Dr. ${doctor.user.name} on ${new Date(date).toDateString()} at ${timeSlot}</p>`
    });

    res.status(201).json({ success: true, appointment });
  } catch (error) { next(error); }
};

// @route GET /api/appointments/my
exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
      .sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
};

// @route GET /api/appointments/doctor
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'name email phone avatar')
      .sort({ date: 1 });
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
};

// @route PUT /api/appointments/:id/status
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, notes, prescription } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, notes, prescription },
      { new: true }
    ).populate('patient', 'name email');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const io = req.app.get('io');
    io.emit('appointment-updated', { appointment });

    res.json({ success: true, appointment });
  } catch (error) { next(error); }
};

// @route DELETE /api/appointments/:id
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ success: true, message: 'Appointment cancelled' });
  } catch (error) { next(error); }
};