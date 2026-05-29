const express = require('express');
const { 
  createAppointment, 
  getMyAppointments, 
  updateAppointmentStatus 
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(protect, authorize('patient'), createAppointment);

router.route('/myappointments')
  .get(protect, getMyAppointments);

router.route('/:id/status')
  .put(protect, authorize('doctor', 'admin'), updateAppointmentStatus);

module.exports = router;
