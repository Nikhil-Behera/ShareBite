const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getRequestsForFood,
  updateRequestStatus,
} = require('../controllers/requestController');
const { protect, requireRole } = require('../middleware/auth');

// Receiver routes
router.post('/', protect, requireRole('receiver'), createRequest);
router.get('/my-requests', protect, requireRole('receiver'), getMyRequests);

// Donor routes
router.get('/food/:foodId', protect, requireRole('donor'), getRequestsForFood);
router.put('/:id/status', protect, requireRole('donor'), updateRequestStatus);

module.exports = router;
