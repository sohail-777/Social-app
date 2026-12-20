const mongoose = require('mongoose');

// Collection 2: posts. Likes and comments are embedded so only two collections are needed.
const postSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, default: '', maxlength: 1000 },
  image: { type: String, default: '' },
  likes: [{ type: String }], // usernames of users who liked
  comments: [{
    username: String,
    text: { type: String, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

postSchema.index({ createdAt: -1 }); // fast feed pagination

module.exports = mongoose.model('Post', postSchema);
