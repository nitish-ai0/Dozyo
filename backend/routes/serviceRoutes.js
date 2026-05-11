const express = require('express');
const router = express.Router();
const { getServices, getServiceById, createService } = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/').get(getServices).post(protect, authorize('admin', 'professional'), createService);
router.route('/:id').get(getServiceById);

module.exports = router;
