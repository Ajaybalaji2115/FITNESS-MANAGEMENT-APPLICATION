import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Calendar, Clock, CheckCircle, XCircle, Activity, Menu, Star, MessageSquare, Pill } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Import newly created components
import Sidebar from '../components/dashboard/Sidebar';
import AdminView from '../components/dashboard/AdminView';
import DoctorProfileEdit from '../components/dashboard/DoctorProfileEdit';
import PatientProfileEdit from '../components/dashboard/PatientProfileEdit';
import PatientPrescriptions from '../components/dashboard/PatientPrescriptions';
import WritePrescription from '../components/dashboard/WritePrescription';
import DoctorBlogs from '../components/dashboard/DoctorBlogs';

const Dashboard = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Sidebar State
  const [activeTab, setActiveTab] = useState('appointments');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Review State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

  // Prescription State
  const [prescriptionModalOpen, setPrescriptionModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    // If Admin, default to stats
    if (user?.role === 'admin' && activeTab === 'appointments') {
      setActiveTab('stats');
    }
  }, [user]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/appointments/myappointments');
      setAppointments(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === 'appointments') {
      fetchAppointments();
    }
  }, [user, activeTab]);

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      await axios.put(`/appointments/${appointmentId}/status`, { status });
      toast.success(`Appointment ${status}`);
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/doctors/${selectedAppointment.doctor._id}/reviews`, {
        appointmentId: selectedAppointment._id,
        rating: reviewData.rating,
        comment: reviewData.comment
      });
      toast.success('Review submitted successfully!');
      setReviewModalOpen(false);
      setReviewData({ rating: 5, comment: '' });
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  if (authLoading || (loading && activeTab === 'appointments')) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex justify-center items-center bg-slate-50">
        <Activity className="h-12 w-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  // Renders the appointments table
  const renderAppointments = () => (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Calendar className="text-primary w-6 h-6" /> 
        {user.role === 'patient' ? 'My Appointments' : user.role === 'doctor' ? 'Patient Appointments' : 'All System Appointments'}
      </h2>

      {appointments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900">No appointments found</h3>
          <p className="text-gray-500 mt-1">Your schedule is clear.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100">
                <th className="py-4 px-4 font-semibold text-gray-600">Date & Time</th>
                <th className="py-4 px-4 font-semibold text-gray-600">
                  {user.role === 'patient' ? 'Doctor' : 'Patient'}
                </th>
                <th className="py-4 px-4 font-semibold text-gray-600">Status</th>
                <th className="py-4 px-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{new Date(apt.date).toLocaleDateString()}</div>
                    <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" /> {apt.timeSlot}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {user.role === 'patient' ? (
                      <div>
                        <div className="font-medium text-primary">Dr. {apt.doctor?.user?.name || 'Unknown'}</div>
                        {apt.bookingFor && apt.bookingFor !== 'Self' && (
                          <div className="text-xs text-amber-600 font-bold mt-1 bg-amber-50 inline-block px-2 py-0.5 rounded">
                            For: {apt.bookingFor}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <div className="font-medium text-gray-800">{apt.patient?.name || 'Unknown'}</div>
                        {apt.bookingFor && apt.bookingFor !== 'Self' && (
                          <div className="text-xs text-amber-600 font-bold mt-1 bg-amber-50 inline-block px-2 py-0.5 rounded">
                            For: {apt.bookingFor}
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      apt.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
                      apt.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                      apt.status === 'Completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {apt.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      {user.role !== 'patient' && apt.status === 'Pending' && (
                        <button 
                          onClick={() => handleStatusUpdate(apt._id, 'Confirmed')}
                          className="p-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                          title="Confirm"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      )}
                      {user.role !== 'patient' && (apt.status === 'Pending' || apt.status === 'Confirmed') && (
                        <button 
                          onClick={() => handleStatusUpdate(apt._id, 'Cancelled')}
                          className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Cancel"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      )}
                      {user.role === 'doctor' && (apt.status === 'Confirmed' || apt.status === 'Completed') && (
                        <button 
                          onClick={() => { setSelectedAppointment(apt); setPrescriptionModalOpen(true); }}
                          className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Write Prescription"
                        >
                          <Pill className="w-5 h-5" />
                        </button>
                      )}
                      {user.role === 'doctor' && apt.status === 'Confirmed' && (
                        <button 
                          onClick={() => handleStatusUpdate(apt._id, 'Completed')}
                          className="p-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                          title="Mark as Completed"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      )}
                      {user.role === 'patient' && apt.status === 'Completed' && (
                        <button 
                          onClick={() => { setSelectedAppointment(apt); setReviewModalOpen(true); }}
                          className="p-2 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-lg transition-colors"
                          title="Leave Review"
                        >
                          <Star className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-64px)] relative">
      {/* Mobile Menu Button */}
      <button 
        className="lg:hidden fixed top-20 left-4 z-50 p-2 bg-white rounded-lg shadow-md border border-gray-200"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu className="w-6 h-6 text-gray-700" />
      </button>

      {/* Sidebar - Desktop & Mobile */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transform transition-transform duration-300 z-40 relative`}>
        <Sidebar activeTab={activeTab} setActiveTab={(tab) => { setActiveTab(tab); setSidebarOpen(false); }} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 p-6 lg:p-10 w-full">
        {activeTab === 'appointments' && renderAppointments()}
        {activeTab === 'prescriptions' && user.role === 'patient' && <PatientPrescriptions />}
        {activeTab === 'blogs' && user.role === 'doctor' && <DoctorBlogs />}
        {activeTab === 'profile' && user.role === 'doctor' && <DoctorProfileEdit />}
        {activeTab === 'profile' && user.role === 'patient' && <PatientProfileEdit />}
        {user.role === 'admin' && ['stats', 'doctors', 'patients'].includes(activeTab) && (
          <AdminView activeTab={activeTab} />
        )}
      </div>

      {/* Write Prescription Modal (Doctor) */}
      {prescriptionModalOpen && selectedAppointment && (
        <WritePrescription 
          appointment={selectedAppointment} 
          onClose={() => setPrescriptionModalOpen(false)} 
        />
      )}

      {/* Review Modal */}
      {reviewModalOpen && selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Leave a Review</h3>
            <p className="text-gray-500 mb-6">For Dr. {selectedAppointment.doctor?.user?.name}</p>
            
            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Rating (1-5)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewData({ ...reviewData, rating: num })}
                      className="p-1 focus:outline-none"
                    >
                      <Star className={`w-8 h-8 ${reviewData.rating >= num ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Comment</label>
                <textarea
                  required
                  rows="4"
                  value={reviewData.comment}
                  onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary resize-none"
                  placeholder="Share your experience..."
                ></textarea>
              </div>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="flex-1 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-white bg-primary hover:bg-sky-600 rounded-xl font-bold transition-colors shadow-md"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
