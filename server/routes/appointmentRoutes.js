const express = require('express');
const router = express.Router();
const { createAppointment, getMyAppointments, getDoctorAppointments, updateStatus, cancelAppointment } = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.post('/', protect, authorize('patient'), createAppointment);
router.get('/my', protect, authorize('patient'), getMyAppointments);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);
router.put('/:id/status', protect, authorize('doctor', 'admin'), updateStatus);
router.delete('/:id', protect, authorize('patient'), cancelAppointment);

module.exports = router;