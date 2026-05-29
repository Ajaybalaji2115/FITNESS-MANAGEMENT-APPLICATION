const Blog = require('../models/Blog');
const Doctor = require('../models/Doctor');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate({ path: 'author', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt');
    res.status(200).json({ success: true, count: blogs.length, data: blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public
exports.getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate({ path: 'author', populate: { path: 'user', select: 'name' } })
      .populate('comments.user', 'name');
    
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new blog
// @route   POST /api/blogs
// @access  Private (Doctor only)
exports.createBlog = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Only approved doctors can write blogs' });
    }

    req.body.author = doctor._id;
    const blog = await Blog.create(req.body);

    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private (Doctor only)
exports.updateBlog = async (req, res) => {
  try {
    let blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const doctor = await Doctor.findOne({ user: req.user.id });
    if (blog.author.toString() !== doctor._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this blog' });
    }

    blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private (Doctor only)
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const doctor = await Doctor.findOne({ user: req.user.id });
    if (blog.author.toString() !== doctor._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this blog' });
    }

    await blog.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Like / Unlike a blog
// @route   PUT /api/blogs/:id/like
// @access  Private
exports.toggleLike = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const isLiked = blog.likes.includes(req.user.id);
    if (isLiked) {
      blog.likes = blog.likes.filter(id => id.toString() !== req.user.id);
    } else {
      blog.likes.push(req.user.id);
    }
    
    await blog.save();
    res.status(200).json({ success: true, data: blog.likes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add comment to blog
// @route   POST /api/blogs/:id/comment
// @access  Private
exports.addComment = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const newComment = {
      user: req.user.id,
      text: req.body.text
    };

    blog.comments.push(newComment);
    await blog.save();
    
    const populatedBlog = await Blog.findById(req.params.id).populate('comments.user', 'name');
    res.status(200).json({ success: true, data: populatedBlog.comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
