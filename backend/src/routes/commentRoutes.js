const express = require('express');
const { addComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { commentValidation } = require('../validators/commentValidator');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.route('/:postId')
  .post(protect, commentValidation, validate, addComment)
  .get(getComments);

router.route('/:commentId')
  .delete(protect, deleteComment);

module.exports = router;
