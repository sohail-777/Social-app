const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// Image upload: 3MB max, images only
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname)),
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

// GET /api/posts?cursor=<ISO date>&limit=10 : public feed, newest first, cursor pagination
router.get('/', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 10, 30);
  const filter = req.query.cursor ? { createdAt: { $lt: new Date(req.query.cursor) } } : {};
  const posts = await Post.find(filter).sort({ createdAt: -1 }).limit(limit + 1).lean();
  const hasMore = posts.length > limit;
  if (hasMore) posts.pop();
  res.json({ posts, nextCursor: hasMore ? posts[posts.length - 1].createdAt : null });
});

// POST /api/posts : text, image, or both (at least one)
router.post('/', auth, upload.single('image'), async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text && !req.file) return res.status(400).json({ message: 'Add some text or an image' });
  const post = await Post.create({
    userId: req.user.id, username: req.user.username, text,
    image: req.file ? `/uploads/${req.file.filename}` : '',
  });
  res.status(201).json(post);
});

// POST /api/posts/:id/like : toggles like for the current user
router.post('/:id/like', auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const op = post.likes.includes(req.user.username) ? { $pull: { likes: req.user.username } } : { $addToSet: { likes: req.user.username } };
  res.json(await Post.findByIdAndUpdate(req.params.id, op, { new: true }));
});

// POST /api/posts/:id/comment
router.post('/:id/comment', auth, async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
  const post = await Post.findByIdAndUpdate(req.params.id,
    { $push: { comments: { username: req.user.username, text } } }, { new: true });
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
});

module.exports = router;
