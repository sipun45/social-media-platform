const express = require('express');
const {
  createPost,
  getPosts,
  getPost,
  updatePost,
  deletePost
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const { postValidation } = require('../validators/postValidator');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.route('/')
  .get(getPosts)
  .post(protect, postValidation, validate, createPost);

router.route('/:id')
  .get(getPost)
  .put(protect, updatePost)
  .delete(protect, deletePost);

module.exports = router;
