const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getProfessionals,
  verifyProfessional,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);
router.get('/professionals', getProfessionals);

router.put(
  '/professionals/:id/verification',
  protect,
  authorize('admin'),
  verifyProfessional,
);
module.exports = router;
