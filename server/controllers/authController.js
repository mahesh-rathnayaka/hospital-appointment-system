const User = require('../models/User');
const Doctor = require('../models/Doctor');
const jwt = require('jsonwebtoken');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @route POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, specialization, consultationFee, hospital } = req.body;

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    if (role === 'doctor' && (!specialization || !consultationFee || !hospital)) {
      return res.status(400).json({ message: 'Specialization, consultation fee, and hospital are required for doctors' });
    }

    const user = await User.create({ name, email, password, role: role || 'patient', phone });

    // If registering as doctor, create Doctor profile
    if (role === 'doctor') {
      try {
        await Doctor.create({ user: user._id, specialization, consultationFee, hospital });
      } catch (err) {
        await User.findByIdAndDelete(user._id);
        throw err;
      }
    }

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: { _id: user._id, name, email, role: user.role }
    });
  } catch (error) { next(error); }
};

// @route POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      success: true,
      token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
    });
  } catch (error) { next(error); }
};

// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @route PUT /api/auth/update-profile
exports.updateProfile = async (req, res, next) => {
  try {
    const fields = ['name', 'phone', 'address', 'dateOfBirth', 'gender', 'bloodGroup', 'avatar'];
    const updates = {};
    fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (error) { next(error); }
};