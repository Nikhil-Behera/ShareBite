const express = require('express');
const router = express.Router();
const {
  createPost,
  getPosts,
  getMyPosts,
  getPost,
  updatePost,
  deletePost,
} = require('../controllers/foodController');
const { protect, requireRole } = require('../middleware/auth');

// Specific named routes MUST come before param routes like /:id
router.get('/donor/my-posts', protect, requireRole('donor'), getMyPosts);

// Public routes
router.get('/', getPosts);
router.get('/:id', getPost);
router.post('/', protect, requireRole('donor'), createPost);
router.put('/:id', protect, requireRole('donor'), updatePost);
router.delete('/:id', protect, requireRole('donor'), deletePost);

module.exports = router;
