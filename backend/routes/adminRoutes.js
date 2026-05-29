const express = require('express');
const { getStats, getAllPatients } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.route('/stats').get(getStats);
router.route('/patients').get(getAllPatients);

module.exports = router;
