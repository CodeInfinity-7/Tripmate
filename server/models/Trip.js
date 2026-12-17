const { Schema, model } = require('mongoose');
const ref = { type: Schema.Types.ObjectId, ref: 'User' };
module.exports = model('Trip', new Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 80 },
  destination: { type: String, required: [true, 'Destination is required'], trim: true },
  startDate: Date,
  endDate: Date,
  spots: { type: Number, min: [1, 'At least 1 spot'], default: 3 },
  budget: { type: String, default: '' },
  reviews: [{ user: ref, rating: { type: Number, min: 1, max: 5 }, text: { type: String, maxlength: 300 } }],
  plan: { type: String, default: '', maxlength: 2000 },
  companions: { type: Number, min: 0, max: 50, default: 0 },
  requests: [{ user: ref, name: String, phone: String, age: Number, note: { type: String, maxlength: 300 }, approved: { type: Boolean, default: false } }],
  description: { type: String, default: '', maxlength: 600 },
  host: { ...ref, required: true },
  members: [ref],
  messages: [{ user: ref, text: String, at: { type: Date, default: Date.now } }],
  expenses: [{ what: String, amount: Number, paidBy: ref, at: { type: Date, default: Date.now } }],
}, { timestamps: true }));