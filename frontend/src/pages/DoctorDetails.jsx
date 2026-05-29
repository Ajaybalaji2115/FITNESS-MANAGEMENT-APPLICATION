import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Calendar as CalendarIcon, Clock, Star, MapPin, Award, User, Activity } from 'lucide-react';

const DoctorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Booking state
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [bookingFor, setBookingFor] = useState('Self');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, revRes] = await Promise.all([
          axios.get(`/doctors/${id}`),
          axios.get(`/doctors/${id}/reviews`)
        ]);
        setDoctor(docRes.data.data);
        setReviews(revRes.data.data);
        
        // Fetch family members if logged in as patient
        if (user?.role === 'patient') {
          const profileRes = await axios.get('/users/profile');
          if (profileRes.data.data.familyMembers) {
            setFamilyMembers(profileRes.data.data.familyMembers);
          }
        }
        
        // Default select next day for date input
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setSelectedDate(tomorrow.toISOString().split('T')[0]);
      } catch (error) {
        toast.error('Failed to load doctor details');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning('Please login to book an appointment');
      navigate('/login');
      return;
    }

    if (user.role !== 'patient') {
      toast.error('Only patients can book appointments');
      return;
    }

    if (!selectedDate || !selectedTime) {
      toast.error('Please select both date and time');
      return;
    }

    setBookingLoading(true);
    try {
      await axios.post('/appointments', {
        doctorId: doctor._id,
        date: selectedDate,
        timeSlot: selectedTime,
        reason,
        bookingFor
      });
      toast.success('Appointment booked successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex justify-center items-center bg-slate-50">
        <Activity className="h-12 w-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex justify-center items-center bg-slate-50">
        <h2 className="text-2xl font-bold text-gray-700">Doctor not found</h2>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-64px)] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Doctor Profile Information */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-8 items-start">
              <div className="w-32 h-32 bg-sky-100 rounded-full flex items-center justify-center text-primary font-bold text-4xl flex-shrink-0">
                {doctor.user?.name?.charAt(0) || 'D'}
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Dr. {doctor.user?.name}</h1>
                <p className="text-xl text-primary font-semibold mb-4">{doctor.specialty}</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div className="flex items-center bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                    <Star className={`h-4 w-4 mr-2 ${doctor.averageRating > 0 ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                    <span className="font-bold mr-1">{doctor.averageRating > 0 ? doctor.averageRating.toFixed(1) : 'New'}</span>
                    <span className="text-gray-500">({doctor.numReviews} Reviews)</span>
                  </div>
                  <div className="flex items-center bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="font-medium">Fee: ${doctor.consultationFee}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" /> About
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{doctor.about}</p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" /> Qualifications
              </h2>
              <ul className="space-y-3">
                {doctor.qualifications?.map((qual, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 mt-2 bg-primary rounded-full"></div>
                    <span className="text-gray-700">{qual}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" /> Patient Reviews
              </h2>
              {reviews.length === 0 ? (
                <p className="text-gray-500 italic">No reviews yet for this doctor.</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review._id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-bold text-gray-900">{review.patient?.name || 'Anonymous Patient'}</div>
                        <div className="flex text-amber-400">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star key={star} className={`w-4 h-4 ${review.rating >= star ? 'fill-amber-400' : 'text-gray-200'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600">{review.comment}</p>
                      <p className="text-xs text-gray-400 mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking Form Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" /> Book Appointment
              </h3>

              <form onSubmit={handleBookAppointment} className="space-y-6">
                {user?.role === 'patient' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Booking For</label>
                    <select 
                      value={bookingFor} 
                      onChange={(e) => setBookingFor(e.target.value)} 
                      className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary text-gray-700 font-medium"
                    >
                      <option value="Self">Self ({user.name})</option>
                      {familyMembers.map(member => (
                        <option key={member._id} value={member.name}>{member.name} ({member.relation})</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Date</label>
                  <input 
                    type="date" 
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={selectedDate} 
                    onChange={(e) => setSelectedDate(e.target.value)} 
                    className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary text-gray-700" 
                  />
                  {doctor.availableDays && doctor.availableDays.length > 0 && (
                    <p className="text-xs text-primary mt-2 font-medium">Available: {doctor.availableDays.join(', ')}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Time</label>
                  <div className="grid grid-cols-2 gap-3">
                    {doctor.availableTimeSlots?.map((time, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        className={`py-3 px-2 rounded-xl text-sm font-medium border-2 transition-all ${
                          selectedTime === time 
                            ? 'border-primary bg-primary text-white shadow-md' 
                            : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary hover:bg-sky-50'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                    {(!doctor.availableTimeSlots || doctor.availableTimeSlots.length === 0) && (
                      <div className="col-span-2 text-center text-gray-500 py-4 bg-gray-50 rounded-xl">
                        No time slots available
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for visit (Optional)</label>
                  <textarea
                    rows="3"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary transition-colors bg-gray-50 focus:bg-white resize-none"
                    placeholder="Briefly describe your symptoms..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading || !selectedDate || !selectedTime}
                  className="w-full flex justify-center items-center gap-2 bg-primary hover:bg-sky-600 text-white py-4 rounded-xl font-bold text-lg transition-all transform hover:-translate-y-1 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed mt-4"
                >
                  {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                </button>
                <p className="text-xs text-center text-gray-500 mt-4">
                  You won't be charged yet. Payment is collected at the clinic.
                </p>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DoctorDetails;
