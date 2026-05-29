import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Activity, Heart, MessageCircle, Calendar, ArrowLeft, Send } from 'lucide-react';
import { toast } from 'react-toastify';

const BlogDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`/blogs/${id}`);
        setBlog(res.data.data);
        setLikeCount(res.data.data.likes?.length || 0);
        if (user) {
          setIsLiked(res.data.data.likes?.includes(user._id));
        }
      } catch (error) {
        toast.error('Failed to load blog');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id, user]);

  const handleLike = async () => {
    if (!user) return toast.warning('Please login to like this article');
    try {
      const res = await axios.put(`/blogs/${id}/like`);
      setIsLiked(!isLiked);
      setLikeCount(res.data.data.length);
    } catch (error) {
      toast.error('Failed to like article');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.warning('Please login to comment');
    if (!commentText.trim()) return;

    try {
      const res = await axios.post(`/blogs/${id}/comment`, { text: commentText });
      setBlog({ ...blog, comments: res.data.data });
      setCommentText('');
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-slate-50">
        <Activity className="h-12 w-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50">
        <h2 className="text-2xl font-bold text-gray-700 mb-4">Article not found</h2>
        <Link to="/blogs" className="text-primary font-bold flex items-center gap-2 hover:underline">
          <ArrowLeft className="w-5 h-5" /> Back to Articles
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link to="/blogs" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary font-bold mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Back to Articles
        </Link>

        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 mb-8">
          <img 
            src={blog.imageUrl} 
            alt={blog.title} 
            className="w-full h-80 md:h-96 object-cover"
          />
          <div className="p-8 md:p-12">
            <div className="flex items-center gap-4 mb-6">
              <span className="bg-sky-100 text-primary px-4 py-1.5 rounded-full text-sm font-bold">
                {blog.category}
              </span>
              <span className="text-gray-400 text-sm flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {new Date(blog.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-8 leading-tight">
              {blog.title}
            </h1>

            <div className="flex items-center gap-4 pb-8 mb-8 border-b border-gray-100">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold text-xl">
                {blog.author?.user?.name?.charAt(0) || 'D'}
              </div>
              <div>
                <p className="font-bold text-gray-900">Dr. {blog.author?.user?.name}</p>
                <p className="text-sm text-gray-500">Medical Professional</p>
              </div>
            </div>

            <div className="prose prose-lg max-w-none prose-p:text-gray-600 prose-headings:text-gray-900">
              <div dangerouslySetInnerHTML={{ __html: blog.content }}></div>
            </div>

            <div className="mt-12 flex items-center gap-6 pt-6 border-t border-gray-100">
              <button 
                onClick={handleLike}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-colors ${
                  isLiked ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-red-500'
                }`}
              >
                <Heart className={`w-6 h-6 ${isLiked ? 'fill-red-500' : ''}`} />
                {likeCount} {likeCount === 1 ? 'Like' : 'Likes'}
              </button>
              <div className="flex items-center gap-2 px-6 py-3 rounded-full font-bold bg-gray-50 text-gray-500">
                <MessageCircle className="w-6 h-6" />
                {blog.comments?.length || 0} Comments
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary" /> Comments
          </h3>

          <form onSubmit={handleCommentSubmit} className="mb-10 flex gap-4">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={user ? "Write a comment..." : "Please login to comment"}
              disabled={!user}
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white transition-colors"
            />
            <button 
              type="submit"
              disabled={!user || !commentText.trim()}
              className="bg-primary hover:bg-sky-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Send className="w-5 h-5" /> Post
            </button>
          </form>

          <div className="space-y-6">
            {blog.comments?.length === 0 ? (
              <p className="text-gray-500 italic text-center py-6">No comments yet. Be the first to share your thoughts!</p>
            ) : (
              blog.comments?.map(comment => (
                <div key={comment._id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold flex-shrink-0">
                    {comment.user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-gray-900">{comment.user?.name || 'Anonymous User'}</span>
                      <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-700">{comment.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default BlogDetails;
