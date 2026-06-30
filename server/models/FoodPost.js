const mongoose = require('mongoose');

const foodPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    isVeg: {
      type: Boolean,
      required: [true, 'Please specify if food is veg or non-veg'],
      default: true,
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
    },
    availableTill: {
      type: Date,
      required: [true, 'Available till date/time is required'],
    },
    imageUrl: {
      type: String,
      default: '',
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

// Index for faster search queries
foodPostSchema.index({ title: 'text', location: 'text' });

module.exports = mongoose.model('FoodPost', foodPostSchema);
