import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { BookOpen, Plus, Trash2, Edit, Activity, Heart, MessageCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import WriteBlog from './WriteBlog';

const DoctorBlogs = () => {
  const { user } = useContext(AuthContext);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // 'list' or 'write'
  const [editBlogId, setEditBlogId] = useState(null);

  const fetchMyBlogs = async () => {
    try {
      const res = await axios.get('/blogs');
      // Filter for blogs authored by this doctor
      // In a real app with pagination, we'd have a specific /api/blogs/my endpoint
      // For now, since doctors create blogs with their author ID, we can filter by user.name as a fallback, 
      // but ideally we check author.user._id === user._id
      const myBlogs = res.data.data.filter(b => b.author?.user?._id === user._id || b.author?.user?.name === user.name);
      setBlogs(myBlogs);
    } catch (error) {
      toast.error('Failed to load your blogs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'list') {
      fetchMyBlogs();
    }
  }, [view]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;
    try {
      await axios.delete(`/blogs/${id}`);
      toast.success('Blog deleted successfully');
      fetchMyBlogs();
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  const handleEdit = (id) => {
    setEditBlogId(id);
    setView('write');
  };

  if (view === 'write') {
    return (
      <WriteBlog 
        blogId={editBlogId} 
        onCancel={() => { setView('list'); setEditBlogId(null); }} 
        onSuccess={() => { setView('list'); setEditBlogId(null); }}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Activity className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BookOpen className="text-primary w-6 h-6" /> My Health Blogs
        </h2>
        <button 
          onClick={() => { setEditBlogId(null); setView('write'); }}
          className="flex items-center gap-2 bg-primary hover:bg-sky-600 text-white px-5 py-2.5 rounded-full font-bold transition-colors"
        >
          <Plus className="w-5 h-5" /> Write New Article
        </button>
      </div>

      {blogs.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 shadow-sm border border-gray-100 text-center">
          <BookOpen className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800">You haven't written any blogs yet</h3>
          <p className="text-gray-500 mt-2 mb-6">Share your medical expertise and health tips with patients.</p>
          <button 
            onClick={() => { setEditBlogId(null); setView('write'); }}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary px-6 py-3 rounded-full font-bold hover:bg-primary/20 transition-colors"
          >
            <Plus className="w-5 h-5" /> Start Writing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogs.map(blog => (
            <div key={blog._id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">
              <div className="h-48 overflow-hidden relative">
                <span className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
                  {blog.category}
                </span>
                <img 
                  src={blog.imageUrl} 
                  alt={blog.title} 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex flex-col flex-grow">
                <div className="text-xs text-gray-400 mb-2">{new Date(blog.createdAt).toLocaleDateString()}</div>
                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{blog.title}</h3>
                
                <div className="flex gap-4 text-gray-400 text-sm mt-auto pb-4 pt-2 border-b border-gray-50">
                  <span className="flex items-center gap-1"><Heart className="w-4 h-4" /> {blog.likes?.length || 0} Likes</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-4 h-4" /> {blog.comments?.length || 0} Comments</span>
                </div>
                
                <div className="flex justify-between items-center pt-4">
                  <button 
                    onClick={() => handleEdit(blog._id)}
                    className="flex items-center gap-1 text-primary font-semibold hover:text-sky-600 transition-colors"
                  >
                    <Edit className="w-4 h-4" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(blog._id)}
                    className="flex items-center gap-1 text-red-400 font-semibold hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorBlogs;
