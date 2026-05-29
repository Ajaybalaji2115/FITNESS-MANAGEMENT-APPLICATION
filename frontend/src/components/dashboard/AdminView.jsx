import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Stethoscope, Calendar as CalendarIcon, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const AdminView = ({ activeTab }) => {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'stats') {
          const res = await axios.get('/admin/stats');
          setStats(res.data.data);
        } else if (activeTab === 'doctors') {
          const res = await axios.get('/doctors/admin/all');
          setDoctors(res.data.data);
        } else if (activeTab === 'patients') {
          const res = await axios.get('/admin/patients');
          setPatients(res.data.data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeTab]);

  const handleApproveDoctor = async (id, isApproved) => {
    try {
      await axios.put(`/doctors/${id}/approve`, { isApproved });
      toast.success(isApproved ? 'Doctor Approved' : 'Doctor Rejected');
      // Refresh doctors
      const res = await axios.get('/doctors/admin/all');
      setDoctors(res.data.data);
    } catch (error) {
      toast.error('Failed to update doctor status');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading data...</div>;

  if (activeTab === 'stats' && stats) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">System Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-4 bg-sky-100 text-primary rounded-full"><Users className="w-8 h-8" /></div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Patients</p>
              <h3 className="text-3xl font-bold text-gray-900">{stats.totalPatients}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-4 bg-indigo-100 text-indigo-600 rounded-full"><Stethoscope className="w-8 h-8" /></div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Approved Doctors</p>
              <h3 className="text-3xl font-bold text-gray-900">{stats.totalDoctors}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-4 bg-amber-100 text-amber-600 rounded-full"><CalendarIcon className="w-8 h-8" /></div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Appointments</p>
              <h3 className="text-3xl font-bold text-gray-900">{stats.totalAppointments}</h3>
            </div>
          </div>
        </div>
        
        {stats.pendingDoctors > 0 && (
          <div className="mt-8 bg-amber-50 border border-amber-200 p-6 rounded-2xl flex justify-between items-center">
            <div>
              <h3 className="text-amber-800 font-bold text-lg">Action Required</h3>
              <p className="text-amber-700">You have {stats.pendingDoctors} doctor(s) awaiting approval.</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'doctors') {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Doctors</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100">
                <th className="py-4 px-4 font-semibold text-gray-600">Name</th>
                <th className="py-4 px-4 font-semibold text-gray-600">Specialty</th>
                <th className="py-4 px-4 font-semibold text-gray-600">Status</th>
                <th className="py-4 px-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {doctors.map(doc => (
                <tr key={doc._id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4 font-medium">Dr. {doc.user?.name}</td>
                  <td className="py-4 px-4 text-gray-500">{doc.specialty}</td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${doc.isApproved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {doc.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-4 px-4 flex gap-2">
                    {!doc.isApproved ? (
                      <button onClick={() => handleApproveDoctor(doc._id, true)} className="p-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg"><CheckCircle className="w-5 h-5"/></button>
                    ) : (
                      <button onClick={() => handleApproveDoctor(doc._id, false)} className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg"><XCircle className="w-5 h-5"/></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'patients') {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Patients</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100">
                <th className="py-4 px-4 font-semibold text-gray-600">Name</th>
                <th className="py-4 px-4 font-semibold text-gray-600">Email</th>
                <th className="py-4 px-4 font-semibold text-gray-600">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {patients.map(p => (
                <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4 font-medium">{p.name}</td>
                  <td className="py-4 px-4 text-gray-500">{p.email}</td>
                  <td className="py-4 px-4 text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
};

export default AdminView;
