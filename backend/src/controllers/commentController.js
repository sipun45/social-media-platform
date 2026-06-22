const Comment = require('../models/Comment');
const Post = require('../models/Post');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');

// @desc    Add comment to a post
// @route   POST /api/comments/:postId
// @access  Private
const addComment = asyncHandler(async (req, res, next) => {
  req.body.post = req.params.postId;
  req.body.user = req.user.id;

  const post = await Post.findById(req.params.postId);

  if (!post) {
    return next(new ErrorResponse(`No post found with the id of ${req.params.postId}`, 404));
  }

  const comment = await Comment.create(req.body);

  // Increment comment count
  post.commentCount += 1;
  await post.save();

  res.status(201).json({
    success: true,
    data: comment
  });
});

// @desc    Get comments for a post
// @route   GET /api/comments/:postId
// @access  Public
const getComments = asyncHandler(async (req, res, next) => {
  const comments = await Comment.find({ post: req.params.postId })
    .populate({
      path: 'user',
      select: 'name email'
    })
    .sort({ createdAt: -1 }); // Newest first

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments
  });
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private
const deleteComment = asyncHandler(async (req, res, next) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return next(new ErrorResponse(`No comment with the id of ${req.params.commentId}`, 404));
  }

  const post = await Post.findById(comment.post);

  // Authorization rules: Comment owner OR Post owner can delete
  if (comment.user.toString() !== req.user.id && (post && post.author.toString() !== req.user.id)) {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this comment`, 403));
  }

  await comment.deleteOne();

  // Decrement comment count if post exists
  if (post) {
    post.commentCount = Math.max(0, post.commentCount - 1);
    await post.save();
  }

  res.status(200).json({
    success: true,
    data: {}
  });
});

module.exports = {
  addComment,
  getComments,
  deleteComment
};
