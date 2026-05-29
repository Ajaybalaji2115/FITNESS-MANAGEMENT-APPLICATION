import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { Save, Plus, Trash2, Users } from 'lucide-react';

const PatientProfileEdit = () => {
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: ''
  });
  const [familyMembers, setFamilyMembers] = useState([]);
  const [newFamilyMember, setNewFamilyMember] = useState({ name: '', relation: '', age: '', gender: 'Male' });
  const [loading, setLoading] = useState(false);
  const [familyLoading, setFamilyLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/users/profile');
        if (res.data.data.familyMembers) {
          setFamilyMembers(res.data.data.familyMembers);
        }
      } catch (err) {
        console.error('Failed to fetch profile', err);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name: formData.name, email: formData.email };
      if (formData.password.trim() !== '') {
        payload.password = formData.password;
      }
      await axios.put('/users/profile', payload);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFamilyMember = async (e) => {
    e.preventDefault();
    if (!newFamilyMember.name || !newFamilyMember.relation || !newFamilyMember.age) {
      return toast.error('Please fill all family member fields');
    }
    
    setFamilyLoading(true);
    try {
      const res = await axios.post('/users/family', newFamilyMember);
      setFamilyMembers(res.data.data);
      setNewFamilyMember({ name: '', relation: '', age: '', gender: 'Male' });
      toast.success('Family member added');
    } catch (error) {
      toast.error('Failed to add family member');
    } finally {
      setFamilyLoading(false);
    }
  };

  const handleRemoveFamilyMember = async (id) => {
    try {
      const res = await axios.delete(`/users/family/${id}`);
      setFamilyMembers(res.data.data);
      toast.success('Family member removed');
    } catch (error) {
      toast.error('Failed to remove family member');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Basic Info */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 h-fit">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Basic Information</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password (leave blank to keep current)</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              minLength="6"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" 
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="flex items-center gap-2 bg-primary hover:bg-sky-600 text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50">
            <Save className="w-5 h-5" />
            {loading ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>

      {/* Family Members */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" /> Family Members
        </h2>
        
        {familyMembers.length > 0 ? (
          <div className="space-y-4 mb-8">
            {familyMembers.map((member) => (
              <div key={member._id} className="flex justify-between items-center p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div>
                  <h4 className="font-bold text-gray-900">{member.name}</h4>
                  <p className="text-sm text-gray-500">{member.relation} • {member.age} yrs • {member.gender}</p>
                </div>
                <button 
                  onClick={() => handleRemoveFamilyMember(member._id)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic mb-8">No family members added yet.</p>
        )}

        <h3 className="font-bold text-gray-800 mb-4 border-t pt-6">Add New Family Member</h3>
        <form onSubmit={handleAddFamilyMember} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Name</label>
              <input type="text" required value={newFamilyMember.name} onChange={(e) => setNewFamilyMember({...newFamilyMember, name: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Relation</label>
              <input type="text" required value={newFamilyMember.relation} onChange={(e) => setNewFamilyMember({...newFamilyMember, relation: e.target.value})} placeholder="e.g. Son, Mother" className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Age</label>
              <input type="number" required value={newFamilyMember.age} onChange={(e) => setNewFamilyMember({...newFamilyMember, age: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Gender</label>
              <select value={newFamilyMember.gender} onChange={(e) => setNewFamilyMember({...newFamilyMember, gender: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary">
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={familyLoading} className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3 rounded-xl font-bold transition-colors">
            <Plus className="w-5 h-5" />
            Add Member
          </button>
        </form>
      </div>
    </div>
  );
};

export default PatientProfileEdit;
