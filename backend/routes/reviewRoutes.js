const express = require('express');
const { getReviews, addReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

// mergeParams: true allows accessing doctorId from the parent router
const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getReviews)
  .post(protect, authorize('patient'), addReview);

module.exports = router;
