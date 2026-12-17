const { Schema, model } = require('mongoose');
module.exports = model('User', new Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 40 },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  password: { type: String, required: true, select: false },
  resetHash: { type: String, select: false },
  resetExpires: { type: Date, select: false },
  bio: { type: String, default: '', maxlength: 300 },
  city: { type: String, default: '', maxlength: 60 },
  tags: [String],
  wishes: [{ _id: false, id: Number, text: String, done: Boolean }],
  photos: [{ _id: false, id: Number, src: String, caption: String }],
  notes: [{ text: String, trip: { type: Schema.Types.ObjectId, ref: 'Trip' }, read: { type: Boolean, default: false }, at: { type: Date, default: Date.now } }],
  saved: [{ type: Schema.Types.ObjectId, ref: 'Trip' }],
  avatar: { type: String, default: '' }, // small data URL, resized in the browser
}, { timestamps: true }));