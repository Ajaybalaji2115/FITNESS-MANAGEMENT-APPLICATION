const express = require('express');
const { 
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike,
  addComment
} = require('../controllers/blogController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getBlogs)
  .post(protect, authorize('doctor'), createBlog);

router.route('/:id')
  .get(getBlog)
  .put(protect, authorize('doctor'), updateBlog)
  .delete(protect, authorize('doctor'), deleteBlog);

router.route('/:id/like').put(protect, toggleLike);
router.route('/:id/comment').post(protect, addComment);

module.exports = router;
