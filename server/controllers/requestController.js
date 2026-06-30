const Request = require('../models/Request');
const FoodPost = require('../models/FoodPost');

// @route   POST /api/requests
// @desc    Receiver sends a request for a food post
// @access  Private (Receiver only)
const createRequest = async (req, res, next) => {
  try {
    const { foodId, message } = req.body;

    if (!foodId) {
      return res.status(400).json({ message: 'Food ID is required.' });
    }

    const food = await FoodPost.findById(foodId);
    if (!food) {
      return res.status(404).json({ message: 'Food post not found.' });
    }

    if (food.status !== 'active' || food.availableTill < new Date()) {
      return res.status(400).json({ message: 'This food is no longer available.' });
    }

    if (food.donor.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You can't request your own food post." });
    }

    // Check for duplicate request
    const existing = await Request.findOne({ food: foodId, receiver: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already requested this food.' });
    }

    const request = await Request.create({
      food: foodId,
      receiver: req.user._id,
      donor: food.donor,
      message: message || '',
    });

    await request.populate([
      { path: 'food', select: 'title imageUrl isVeg location' },
      { path: 'receiver', select: 'name email' },
    ]);

    res.status(201).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/requests/my-requests
// @desc    Receiver gets all their requests with status
// @access  Private (Receiver only)
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await Request.find({ receiver: req.user._id })
      .populate({
        path: 'food',
        select: 'title imageUrl isVeg location availableTill quantity status',
        populate: { path: 'donor', select: 'name email phone' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/requests/food/:foodId
// @desc    Donor sees all requests for their specific food post
// @access  Private (Donor only)
const getRequestsForFood = async (req, res, next) => {
  try {
    const { foodId } = req.params;

    const food = await FoodPost.findById(foodId);
    if (!food) {
      return res.status(404).json({ message: 'Food post not found.' });
    }

    if (food.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only view requests for your own posts.' });
    }

    const requests = await Request.find({ food: foodId })
      .populate('receiver', 'name email phone location')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/requests/:id/status
// @desc    Donor accepts or rejects a request
// @access  Private (Donor only)
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "accepted" or "rejected".' });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    if (request.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only manage requests for your own posts.' });
    }

    request.status = status;
    await request.save();

    res.json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRequest, getMyRequests, getRequestsForFood, updateRequestStatus };
