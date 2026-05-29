const express = require('express');
const { 
  getMyPrescriptions, 
  getAppointmentPrescription,
  createPrescription,
  takeMedicine
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All prescription routes require login

router.route('/my').get(authorize('patient'), getMyPrescriptions);
router.route('/appointment/:appointmentId').get(getAppointmentPrescription);
router.route('/').post(authorize('doctor'), createPrescription);
router.route('/:id/take-medicine/:medicineId').put(authorize('patient'), takeMedicine);

module.exports = router;
