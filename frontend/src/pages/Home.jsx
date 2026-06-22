import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Heart, MessageCircle, Clock, Image as ImageIcon } from 'lucide-react';
import { formatDistanceToNow } from '../utils/formatDate';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Create post state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const fetchPosts = async () => {
    try {
      const res = await api.get('/posts');
      setPosts(res.data.posts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (postId) => {
    if (!user) return alert("You must be logged in to like posts");
    try {
      const res = await api.post(`/likes/${postId}`);
      // Optimistic upate
      setPosts(posts.map(p => {
        if (p._id === postId) {
          return {
            ...p,
            likeCount: res.data.likeCount,
            likes: res.data.liked ? [...p.likes, user._id] : p.likes.filter(id => id !== user._id)
          };
        }
        return p;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!title || !content) return;
    try {
      await api.post('/posts', { title, content, imageUrl });
      setTitle('');
      setContent('');
      setImageUrl('');
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-slate-500">Loading feed...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto w-full text-black">
      {/* Feed Column */}
      <div className="space-y-6">

        {/* Create Post Form */}
        {user && (
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-4">Create a Post</h3>
            <form onSubmit={handleCreatePost} className="space-y-3">
              <input
                type="text"
                placeholder="Post Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                required
              />
              <textarea
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[100px] resize-none"
                required
              />
              <div className="flex gap-2 items-center">
                <div className="flex-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <ImageIcon size={18} />
                  </div>
                  <input
                    type="url"
                    placeholder="Image URL (optional)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all text-sm"
                  />
                </div>
                <button type="submit" className="px-6 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 focus:ring-4 focus:ring-slate-200 transition-all font-medium text-sm">
                  Post
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Posts List */}
        {posts.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl text-center border border-slate-200">
            <div className="text-slate-400 mb-2">No posts yet</div>
            <p className="text-sm text-slate-500">Be the first to share something with the world!</p>
          </div>
        ) : (
          posts.map(post => {
            const isLiked = user ? post.likes?.includes(user._id) : false;
            return (
              <div key={post._id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold transform hover:scale-105 transition-transform cursor-pointer">
                        {post.author?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 hover:text-blue-600 transition-colors cursor-pointer">{post.author?.name}</div>
                        <div className="flex items-center text-xs text-slate-500 gap-1 mt-0.5">
                          <Clock size={12} />
                          {formatDistanceToNow(new Date(post.createdAt))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link to={`/post/${post._id}`}>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 hover:text-blue-600 transition-colors">{post.title}</h3>
                    <p className="text-slate-600 mb-4 line-clamp-3 leading-relaxed">{post.content}</p>

                    {post.imageUrl && (
                      <div className="mb-4 rounded-xl overflow-hidden bg-slate-100 object-cover w-full max-h-96">
                        <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </Link>

                  <div className="flex items-center gap-6 mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => handleLike(post._id)}
                      className={`flex items-center gap-2 text-sm font-medium transition-colors ${isLiked ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'}`}
                    >
                      <Heart size={20} fill={isLiked ? "currentColor" : "none"} className={isLiked ? "animate-pulse" : ""} />
                      <span>{post.likeCount}</span>
                    </button>
                    <Link to={`/post/${post._id}`} className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors">
                      <MessageCircle size={20} />
                      <span>{post.commentCount}</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>      
    </div>
  );
};

export default Home;
