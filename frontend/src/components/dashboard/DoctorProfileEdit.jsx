import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { Save } from 'lucide-react';

const DoctorProfileEdit = () => {
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    specialty: '',
    qualifications: '',
    experience: '',
    consultationFee: '',
    about: '',
    availableDays: '',
    availableTimeSlots: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/doctors/profile/me');
        if (res.data.data) {
          const doc = res.data.data;
          setFormData({
            specialty: doc.specialty || '',
            qualifications: doc.qualifications ? doc.qualifications.join(', ') : '',
            experience: doc.experience || '',
            consultationFee: doc.consultationFee || '',
            about: doc.about || '',
            availableDays: doc.availableDays ? doc.availableDays.join(', ') : '',
            availableTimeSlots: doc.availableTimeSlots ? doc.availableTimeSlots.join(', ') : ''
          });
        }
      } catch (err) {
        console.error('Error fetching doctor profile:', err);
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
    
    // Process comma separated fields
    const dataToSend = {
      ...formData,
      qualifications: formData.qualifications.split(',').map(s => s.trim()).filter(Boolean),
      availableDays: formData.availableDays.split(',').map(s => s.trim()).filter(Boolean),
      availableTimeSlots: formData.availableTimeSlots.split(',').map(s => s.trim()).filter(Boolean),
      experience: Number(formData.experience),
      consultationFee: Number(formData.consultationFee)
    };

    try {
      await axios.put('/doctors/profile', dataToSend);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 max-w-3xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Professional Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialty</label>
            <input type="text" name="specialty" value={formData.specialty} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="e.g., Cardiologist" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee ($)</label>
            <input type="number" name="consultationFee" value={formData.consultationFee} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="150" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
            <input type="number" name="experience" value={formData.experience} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="10" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Qualifications (comma separated)</label>
            <input type="text" name="qualifications" value={formData.qualifications} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="MD, MBBS" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">About</label>
          <textarea name="about" rows="4" value={formData.about} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="Brief description of your expertise..."></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Available Days (comma separated)</label>
            <input type="text" name="availableDays" value={formData.availableDays} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="Monday, Wednesday, Friday" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time Slots (comma separated)</label>
            <input type="text" name="availableTimeSlots" value={formData.availableTimeSlots} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary" placeholder="09:00 AM, 10:30 AM" />
          </div>
        </div>

        <button type="submit" disabled={loading} className="flex items-center gap-2 bg-primary hover:bg-sky-600 text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50">
          <Save className="w-5 h-5" />
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default DoctorProfileEdit;
