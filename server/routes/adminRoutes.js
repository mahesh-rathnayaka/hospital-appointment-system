const express = require('express');
const router = express.Router();
const { getDashboardStats, verifyDoctor, getAllUsers } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.use(protect, authorize('admin'));
router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/doctors/:id/verify', verifyDoctor);

module.exports = router;