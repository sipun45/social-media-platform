const { check } = require('express-validator');

const commentValidation = [
  check('content', 'Comment content is required').not().isEmpty()
];

module.exports = {
  commentValidation
};
