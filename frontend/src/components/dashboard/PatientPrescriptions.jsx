import { useState, useEffect } from 'react';
import axios from 'axios';
import { Pill, Calendar as CalendarIcon, CheckCircle, Activity } from 'lucide-react';
import { toast } from 'react-toastify';

const PatientPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPrescriptions = async () => {
    try {
      const res = await axios.get('/prescriptions/my');
      setPrescriptions(res.data.data);
    } catch (error) {
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleTakeMedicine = async (prescriptionId, medicineId) => {
    try {
      await axios.put(`/prescriptions/${prescriptionId}/take-medicine/${medicineId}`);
      toast.success('Medicine logged successfully');
      fetchPrescriptions();
    } catch (error) {
      toast.error('Failed to log medicine');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Activity className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (prescriptions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center">
        <Pill className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-medium text-gray-900">No Prescriptions Found</h3>
        <p className="text-gray-500 mt-1">You don't have any active prescriptions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <Pill className="text-primary w-6 h-6" /> My Prescriptions & Tracker
      </h2>

      {prescriptions.map(rx => (
        <div key={rx._id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-bold text-lg text-gray-900">Dr. {rx.doctor?.user?.name || 'Unknown'}</h3>
              <p className="text-primary font-medium">{rx.doctor?.user?.specialty}</p>
            </div>
            <div className="text-right text-sm text-gray-500">
              <div className="flex items-center gap-1 justify-end">
                <CalendarIcon className="w-4 h-4" />
                {new Date(rx.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          {rx.instructions && (
            <div className="mb-4 bg-amber-50 p-4 rounded-xl border border-amber-100">
              <span className="font-bold text-amber-800 block mb-1">Doctor's Instructions:</span>
              <p className="text-amber-700 text-sm">{rx.instructions}</p>
            </div>
          )}

          <div className="space-y-4">
            <h4 className="font-semibold text-gray-700">Medicines</h4>
            {rx.medicines.map(med => {
              // Calculate completion percentage based on total required vs taken
              let expectedTakesPerDay = 1;
              if (med.frequency === 'Twice a day') expectedTakesPerDay = 2;
              if (med.frequency === 'Thrice a day') expectedTakesPerDay = 3;
              
              const totalRequired = expectedTakesPerDay * med.days;
              const takenCount = med.takenDates?.length || 0;
              const percentComplete = totalRequired > 0 ? Math.min(100, Math.round((takenCount / totalRequired) * 100)) : 0;

              // Check if taken today (basic check)
              const takenToday = med.takenDates?.some(d => new Date(d).toDateString() === new Date().toDateString());

              return (
                <div key={med._id} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg text-gray-800">{med.name}</span>
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-bold">{med.dosage}</span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">{med.frequency} for {med.days} days</p>
                    
                    <div className="mt-3 w-full bg-gray-200 rounded-full h-2.5">
                      <div className="bg-green-500 h-2.5 rounded-full transition-all" style={{ width: `${percentComplete}%` }}></div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{percentComplete}% Completed ({takenCount}/{totalRequired})</p>
                  </div>
                  
                  <button 
                    onClick={() => handleTakeMedicine(rx._id, med._id)}
                    className="flex-shrink-0 flex items-center gap-2 bg-white border border-gray-200 hover:border-green-500 hover:text-green-600 px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm"
                  >
                    <CheckCircle className={`w-4 h-4 ${takenToday ? 'text-green-500' : 'text-gray-400'}`} />
                    Log Dose
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default PatientPrescriptions;
