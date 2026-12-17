const router = require('express').Router();
const {
  getServices,
  getServiceById,
  createService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.get('/', getServices);
router.get('/search', getServices);
router.post('/', protect, authorize('admin'), createService);
router.get('/:id', getServiceById);
module.exports = router;
