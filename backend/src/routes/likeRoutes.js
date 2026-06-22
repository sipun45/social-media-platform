const express = require('express');
const { toggleLike } = require('../controllers/likeController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/:postId', protect, toggleLike);

module.exports = router;
