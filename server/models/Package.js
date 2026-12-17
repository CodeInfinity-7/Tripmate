const { Schema, model } = require('mongoose');
module.exports = model('Package', new Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true },
  destination: { type: String, required: [true, 'Destination is required'], trim: true },
  days: { type: Number, required: [true, 'Days is required'], min: 1 },
  price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
  description: { type: String, default: '' },
  inclusions: [String],
  contact: { type: String, default: '' },
  agency: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true }));
