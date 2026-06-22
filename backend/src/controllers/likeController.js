const Post = require('../models/Post');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');

// @desc    Toggle like on a post
// @route   POST /api/likes/:postId
// @access  Private
const toggleLike = asyncHandler(async (req, res, next) => {
  const post = await Post.findById(req.params.postId);

  if (!post) {
    return next(new ErrorResponse(`No post found with id of ${req.params.postId}`, 404));
  }

  const userId = req.user.id;

  // Check if post has already been liked by this user
  const isLiked = post.likes.includes(userId);

  if (isLiked) {
    // Already liked -> Unlike
    post.likes = post.likes.filter(id => id.toString() !== userId);
  } else {
    // Not liked yet -> Like
    post.likes.push(userId);
  }

  await post.save();

  res.status(200).json({
    success: true,
    liked: !isLiked,
    likeCount: post.likes.length
  });
});

module.exports = {
  toggleLike
};
