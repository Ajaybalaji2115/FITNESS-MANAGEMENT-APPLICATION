const express = require('express');
const { 
  getDoctors, 
  getDoctor, 
  updateDoctorProfile, 
  getAdminDoctors, 
  approveDoctor,
  getDoctorProfile 
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

// Include other resource routers
const reviewRouter = require('./reviewRoutes');

const router = express.Router();

// Re-route into other resource routers
router.use('/:doctorId/reviews', reviewRouter);

router.route('/')
  .get(getDoctors);

router.route('/profile')
  .put(protect, authorize('doctor'), updateDoctorProfile);

router.route('/profile/me')
  .get(protect, authorize('doctor'), getDoctorProfile);

router.route('/admin/all')
  .get(protect, authorize('admin'), getAdminDoctors);

router.route('/:id/approve')
  .put(protect, authorize('admin'), approveDoctor);

router.route('/:id')
  .get(getDoctor);

module.exports = router;
