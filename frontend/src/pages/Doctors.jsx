import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, Activity, MapPin } from 'lucide-react';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get('/doctors');
        setDoctors(res.data.data);
      } catch (error) {
        console.error('Error fetching doctors:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch = doc.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.specialty?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = specialtyFilter === '' || doc.specialty === specialtyFilter;
    return matchesSearch && matchesSpecialty;
  });

  const uniqueSpecialties = [...new Set(doctors.map(doc => doc.specialty))];

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Search */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Find Your Specialist</h1>
          
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by doctor name or specialty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary shadow-sm"
              />
            </div>
            
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary shadow-sm bg-white md:w-64"
            >
              <option value="">All Specialties</option>
              {uniqueSpecialties.map((spec, index) => (
                <option key={index} value={spec}>{spec}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Doctor Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Activity className="h-10 w-10 text-primary animate-spin" />
          </div>
        ) : filteredDoctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDoctors.map((doc) => (
              <div key={doc._id} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-shadow border border-gray-100 flex flex-col h-full">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center text-primary font-bold text-xl flex-shrink-0">
                    {doc.user?.name?.charAt(0) || 'D'}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-1">Dr. {doc.user?.name}</h3>
                    <p className="text-primary font-medium">{doc.specialty}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6 flex-grow">
                  <div className="flex items-center text-gray-600 text-sm">
                    <Star className={`h-4 w-4 mr-2 ${doc.averageRating > 0 ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                    <span className="font-bold mr-1">{doc.averageRating > 0 ? doc.averageRating.toFixed(1) : 'New'}</span>
                    <span className="text-gray-400">({doc.numReviews} reviews)</span>
                    <span className="mx-2">•</span>
                    <span>{doc.experience} Yrs Exp.</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <Clock className="h-4 w-4 text-primary mr-2" />
                    <span className="line-clamp-1">Available: {doc.availableDays?.join(', ')}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                    <span>Consultation Fee: ${doc.consultationFee}</span>
                  </div>
                </div>

                <Link
                  to={`/doctors/${doc._id}`}
                  className="w-full block text-center px-4 py-2 border border-primary text-primary rounded-xl font-medium hover:bg-primary hover:text-white transition-colors"
                >
                  View Profile & Book
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900">No doctors found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Doctors;
