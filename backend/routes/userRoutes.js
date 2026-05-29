const express = require('express');
const { getUserProfile, updateUserProfile, addFamilyMember, removeFamilyMember } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/profile')
  .get(getUserProfile)
  .put(updateUserProfile);

router.route('/family')
  .post(addFamilyMember);

router.route('/family/:memberId')
  .delete(removeFamilyMember);

module.exports = router;
