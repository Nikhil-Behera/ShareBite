const FoodPost = require('../models/FoodPost');

// @route   POST /api/food
// @desc    Create a new food post
// @access  Private (Donor only)
const createPost = async (req, res, next) => {
  try {
    const { title, description, isVeg, quantity, location, availableTill, imageUrl } = req.body;

    if (!title || !description || !quantity || !location || !availableTill) {
      return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    const post = await FoodPost.create({
      title,
      description,
      isVeg: isVeg === true || isVeg === 'true',
      quantity,
      location,
      availableTill,
      imageUrl: imageUrl || '',
      donor: req.user._id,
    });

    await post.populate('donor', 'name email location phone');
    res.status(201).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/food
// @desc    Get all active food posts with optional search & filters
// @access  Public
const getPosts = async (req, res, next) => {
  try {
    const { search, isVeg, sort } = req.query;

    // Base query — only active posts that haven't expired
    const query = {
      status: 'active',
      availableTill: { $gte: new Date() },
    };

    // Search by title or location
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { location: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Filter by veg / non-veg
    if (isVeg !== undefined && isVeg !== '') {
      query.isVeg = isVeg === 'true';
    }

    // Sort options
    let sortOption = { createdAt: -1 }; // Newest first by default
    if (sort === 'expiring') sortOption = { availableTill: 1 };

    const posts = await FoodPost.find(query)
      .populate('donor', 'name email location phone')
      .sort(sortOption);

    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/food/my-posts
// @desc    Get all posts by the logged-in donor
// @access  Private (Donor only)
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await FoodPost.find({ donor: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/food/:id
// @desc    Get a single food post by ID
// @access  Public
const getPost = async (req, res, next) => {
  try {
    const post = await FoodPost.findById(req.params.id).populate(
      'donor',
      'name email location phone bio'
    );

    if (!post) {
      return res.status(404).json({ message: 'Food post not found.' });
    }

    res.json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/food/:id
// @desc    Update a food post
// @access  Private (Donor — own post only)
const updatePost = async (req, res, next) => {
  try {
    const post = await FoodPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Food post not found.' });
    }

    if (post.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own posts.' });
    }

    const updated = await FoodPost.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, post: updated });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/food/:id
// @desc    Delete a food post
// @access  Private (Donor — own post only)
const deletePost = async (req, res, next) => {
  try {
    const post = await FoodPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Food post not found.' });
    }

    if (post.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await post.deleteOne();
    res.json({ success: true, message: 'Food post deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, getPosts, getMyPosts, getPost, updatePost, deletePost };
