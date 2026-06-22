const { check } = require('express-validator');

const postValidation = [
  check('title', 'Title is required').not().isEmpty(),
  check('content', 'Content is required').not().isEmpty()
];

module.exports = {
  postValidation
};
