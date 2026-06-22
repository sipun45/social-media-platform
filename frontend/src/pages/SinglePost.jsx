import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Heart, MessageCircle, Clock, Trash2, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from '../utils/formatDate';

const SinglePost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPostAndComments = async () => {
    try {
      const [postRes, commentsRes] = await Promise.all([
        api.get(`/posts/${id}`),
        api.get(`/comments/${id}`)
      ]);
      setPost(postRes.data.data);
      setComments(commentsRes.data.data);
    } catch (err) {
      console.error(err);
      if(err.response?.status === 404) navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostAndComments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleLike = async () => {
    if (!user) return alert("Please log in to like");
    try {
      const res = await api.post(`/likes/${id}`);
      setPost(prev => ({
        ...prev,
        likeCount: res.data.likeCount,
        likes: res.data.liked ? [...prev.likes, user._id] : prev.likes.filter(uid => uid !== user._id)
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async () => {
    if(window.confirm("Are you sure you want to delete this post?")) {
      try {
        await api.delete(`/posts/${id}`);
        navigate('/');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await api.post(`/comments/${id}`, { content: commentText });
      setCommentText('');
      fetchPostAndComments(); // re-fetch to get new comment
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if(window.confirm("Delete this comment?")) {
      try {
        await api.delete(`/comments/${commentId}`);
        fetchPostAndComments();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return <div className="text-center py-10">Loading post...</div>;
  if (!post) return <div className="text-center py-10">Post not found</div>;

  const isLiked = user ? post.likes?.includes(user._id) : false;
  const isPostOwner = user ? post.author._id === user._id : false;

  return (
    <div className="max-w-3xl mx-auto text-black">
      <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-6 font-medium text-sm">
        <ArrowLeft size={16} />
        Back to Feed
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                {post.author?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-lg text-slate-900">{post.author?.name}</div>
                <div className="flex items-center text-sm text-slate-500 gap-1.5 focus:outline-none">
                  <Clock size={14} />
                  {formatDistanceToNow(new Date(post.createdAt))}
                </div>
              </div>
            </div>
            
            {isPostOwner && (
              <button onClick={handleDeletePost} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete Post">
                <Trash2 size={18} />
              </button>
            )}
          </div>
          
          <h1 className="text-3xl font-bold text-slate-900 mb-4">{post.title}</h1>
          <p className="text-slate-700 text-lg leading-relaxed whitespace-pre-wrap mb-6">{post.content}</p>
          
          {post.imageUrl && (
            <div className="mb-6 rounded-2xl overflow-hidden bg-slate-100">
              <img src={post.imageUrl} alt={post.title} className="w-full h-auto" />
            </div>
          )}

          <div className="flex items-center gap-8 py-4 border-t border-b border-slate-100 mt-8">
            <button onClick={handleLike} className={`flex items-center gap-2 text-lg font-medium transition-colors ${isLiked ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'}`}>
              <Heart size={24} fill={isLiked ? "currentColor" : "none"} />
              <span>{post.likeCount} Likes</span>
            </button>
            <div className="flex items-center gap-2 text-lg font-medium text-slate-500">
              <MessageCircle size={24} />
              <span>{post.commentCount} Comments</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <h3 className="text-xl font-bold text-slate-900 mb-6">Discussion</h3>
        
        {user ? (
          <form onSubmit={handleAddComment} className="mb-8 flex gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center text-blue-700 font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 flex gap-2">
              <input 
                type="text" 
                placeholder="Add a comment..." 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                required
              />
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium">
                Post
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-slate-50 p-4 rounded-xl text-center mb-8 border border-slate-100">
            <Link to="/login" className="font-semibold text-blue-600 hover:underline">Log in</Link> to join the discussion.
          </div>
        )}

        <div className="space-y-6">
          {comments.map(comment => {
            const isCommentOwner = user ? comment.user._id === user._id : false;
            const canDelete = isCommentOwner || isPostOwner;
            return (
              <div key={comment._id} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-slate-600 font-bold text-sm">
                  {comment.user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 bg-slate-50 p-4 rounded-xl rounded-tl-none relative group">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-slate-900 text-sm">{comment.user.name}</span>
                    <span className="text-xs text-slate-400">{formatDistanceToNow(new Date(comment.createdAt))}</span>
                  </div>
                  <p className="text-slate-700">{comment.content}</p>
                  
                  {canDelete && (
                    <button 
                      onClick={() => handleDeleteComment(comment._id)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {comments.length === 0 && (
            <p className="text-center text-slate-500">No comments yet. Be the first to start the conversation!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SinglePost;
