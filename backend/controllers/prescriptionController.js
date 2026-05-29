const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @desc    Get prescriptions for logged in user (patient)
// @route   GET /api/prescriptions/my
// @access  Private (Patient)
exports.getMyPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user.id })
      .populate('doctor')
      .populate('appointment', 'date timeSlot')
      .sort('-createdAt');
      
    // Populate doctor user details for names
    await Prescription.populate(prescriptions, { path: 'doctor.user', select: 'name specialty' });

    res.status(200).json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get prescription for an appointment
// @route   GET /api/prescriptions/appointment/:appointmentId
// @access  Private (Doctor or Patient)
exports.getAppointmentPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findOne({ appointment: req.params.appointmentId })
      .populate('doctor')
      .populate('patient', 'name');
      
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    res.status(200).json({ success: true, data: prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create prescription
// @route   POST /api/prescriptions
// @access  Private (Doctor)
exports.createPrescription = async (req, res) => {
  try {
    const { appointmentId, patientId, medicines, instructions } = req.body;
    
    // Find doctor
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    
    if (appointment.doctor.toString() !== doctor._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to write prescription for this appointment' });
    }

    // Upsert (update or create)
    let prescription = await Prescription.findOne({ appointment: appointmentId });
    
    if (prescription) {
      prescription.medicines = medicines;
      prescription.instructions = instructions;
      await prescription.save();
    } else {
      prescription = await Prescription.create({
        doctor: doctor._id,
        patient: patientId,
        appointment: appointmentId,
        medicines,
        instructions
      });
    }

    res.status(201).json({ success: true, data: prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark medicine as taken
// @route   PUT /api/prescriptions/:id/take-medicine/:medicineId
// @access  Private (Patient)
exports.takeMedicine = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }
    
    if (prescription.patient.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const medicine = prescription.medicines.id(req.params.medicineId);
    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }
    
    // Add current date to takenDates
    medicine.takenDates.push(new Date());
    await prescription.save();

    res.status(200).json({ success: true, data: prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
