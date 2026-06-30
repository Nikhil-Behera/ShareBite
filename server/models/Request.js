const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodPost',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    message: {
      type: String,
      default: '',
      maxlength: [300, 'Message cannot exceed 300 characters'],
    },
  },
  { timestamps: true }
);

// One receiver can only request a specific food post once
requestSchema.index({ food: 1, receiver: 1 }, { unique: true });

module.exports = mongoose.model('Request', requestSchema);
