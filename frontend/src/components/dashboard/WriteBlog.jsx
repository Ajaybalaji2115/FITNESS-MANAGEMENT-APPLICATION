import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Save, Activity } from 'lucide-react';
import { toast } from 'react-toastify';

const WriteBlog = ({ blogId, onCancel, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    category: 'General Health',
    imageUrl: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!blogId);

  useEffect(() => {
    if (blogId) {
      const fetchBlog = async () => {
        try {
          const res = await axios.get(`/blogs/${blogId}`);
          setFormData({
            title: res.data.data.title,
            category: res.data.data.category,
            imageUrl: res.data.data.imageUrl,
            content: res.data.data.content
          });
        } catch (error) {
          toast.error('Failed to load blog details');
          onCancel();
        } finally {
          setFetching(false);
        }
      };
      fetchBlog();
    }
  }, [blogId, onCancel]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Default image if empty
    const payload = { ...formData };
    if (!payload.imageUrl) {
      payload.imageUrl = 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80';
    }

    // Convert newlines to HTML breaks for simple formatting
    payload.content = payload.content.replace(/\n/g, '<br/>');

    try {
      if (blogId) {
        await axios.put(`/blogs/${blogId}`, payload);
        toast.success('Blog updated successfully');
      } else {
        await axios.post('/blogs', payload);
        toast.success('Blog published successfully');
      }
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save blog');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-10 bg-white rounded-3xl border border-gray-100 h-96 items-center">
        <Activity className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const categories = ['General Health', 'Mental Health', 'Nutrition', 'Fitness', 'Pediatrics', 'Cardiology', 'Dermatology', 'Other'];

  // Convert HTML breaks back to newlines for editing
  const displayContent = formData.content.replace(/<br\/>/g, '\n');

  return (
    <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 relative">
      <button 
        onClick={onCancel}
        className="flex items-center gap-2 text-gray-500 hover:text-primary font-bold mb-8 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" /> Back to My Blogs
      </button>

      <h2 className="text-3xl font-extrabold text-gray-900 mb-8">
        {blogId ? 'Edit Article' : 'Write New Article'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Article Title</label>
          <input 
            type="text" 
            name="title" 
            required 
            value={formData.title} 
            onChange={handleChange} 
            placeholder="E.g., 5 Daily Habits for Better Heart Health"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary font-medium" 
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
            <select 
              name="category" 
              value={formData.category} 
              onChange={handleChange} 
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary font-medium text-gray-700"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Cover Image URL (Optional)</label>
            <input 
              type="url" 
              name="imageUrl" 
              value={formData.imageUrl} 
              onChange={handleChange} 
              placeholder="https://..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Article Content</label>
          <textarea 
            name="content" 
            required 
            rows="12"
            value={displayContent} 
            onChange={(e) => setFormData({...formData, content: e.target.value})} 
            placeholder="Write your article content here..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary resize-none"
          ></textarea>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-sky-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50"
          >
            <Save className="w-6 h-6" />
            {loading ? 'Publishing...' : blogId ? 'Update Article' : 'Publish Article'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WriteBlog;
