const Review = require('../models/Review');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @desc    Get reviews for a doctor
// @route   GET /api/doctors/:doctorId/reviews
// @access  Public
exports.getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ doctor: req.params.doctorId }).populate('patient', 'name');
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add review
// @route   POST /api/doctors/:doctorId/reviews
// @access  Private (Patient only)
exports.addReview = async (req, res) => {
  try {
    const { appointmentId, rating, comment } = req.body;
    const doctorId = req.params.doctorId;
    const patientId = req.user.id;

    // Check if the appointment exists and belongs to the user, and is 'Completed'
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    if (appointment.patient.toString() !== patientId) {
      return res.status(401).json({ success: false, message: 'Not authorized to review this appointment' });
    }
    if (appointment.status !== 'Completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed appointments' });
    }

    // Check if review already exists for this appointment
    const existingReview = await Review.findOne({ appointment: appointmentId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Review already submitted for this appointment' });
    }

    const review = await Review.create({
      doctor: doctorId,
      patient: patientId,
      appointment: appointmentId,
      rating,
      comment
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
