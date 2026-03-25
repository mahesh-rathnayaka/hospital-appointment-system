const express = require('express');
const router = express.Router();
const { getAllDoctors, getAvailableSlots } = require('../controllers/doctorController');

router.get('/', getAllDoctors);
router.get('/:id/slots', getAvailableSlots);

module.exports = router;