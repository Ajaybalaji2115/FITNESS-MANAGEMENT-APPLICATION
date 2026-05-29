import { useState, useEffect } from 'react';
import axios from 'axios';
import { Pill, Plus, Trash2, Save, X } from 'lucide-react';
import { toast } from 'react-toastify';

const WritePrescription = ({ appointment, onClose }) => {
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: 'Morning', days: 1 }]);
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Check if prescription already exists
  useEffect(() => {
    const fetchExisting = async () => {
      try {
        const res = await axios.get(`/prescriptions/appointment/${appointment._id}`);
        if (res.data.data) {
          const { medicines: existingMeds, instructions: existingInst } = res.data.data;
          if (existingMeds && existingMeds.length > 0) setMedicines(existingMeds);
          if (existingInst) setInstructions(existingInst);
        }
      } catch (error) {
        // 404 is expected if it's a new prescription
        if (error.response?.status !== 404) {
          console.error('Error fetching existing prescription', error);
        }
      } finally {
        setFetching(false);
      }
    };
    fetchExisting();
  }, [appointment._id]);

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: 'Morning', days: 1 }]);
  };

  const handleRemoveMedicine = (index) => {
    const newMeds = [...medicines];
    newMeds.splice(index, 1);
    setMedicines(newMeds);
  };

  const handleChange = (index, field, value) => {
    const newMeds = [...medicines];
    newMeds[index][field] = value;
    setMedicines(newMeds);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    for (let med of medicines) {
      if (!med.name || !med.dosage || !med.frequency || !med.days) {
        return toast.error('Please fill all medicine fields');
      }
    }

    setLoading(true);
    try {
      await axios.post('/prescriptions', {
        appointmentId: appointment._id,
        patientId: appointment.patient._id,
        medicines,
        instructions
      });
      toast.success('Prescription saved successfully');
      onClose();
    } catch (error) {
      toast.error('Failed to save prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl p-8 max-w-3xl w-full shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Pill className="w-6 h-6 text-primary" /> Write Prescription
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between">
          <div>
            <span className="text-gray-500 text-sm">Patient:</span>
            <span className="font-bold text-gray-900 ml-2">{appointment.patient?.name}</span>
          </div>
          <div>
            <span className="text-gray-500 text-sm">Date:</span>
            <span className="font-bold text-gray-900 ml-2">{new Date(appointment.date).toLocaleDateString()}</span>
          </div>
        </div>

        {fetching ? (
          <div className="text-center py-10 text-gray-500">Loading existing data...</div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">Medicines</h3>
                <button type="button" onClick={handleAddMedicine} className="text-primary text-sm font-bold flex items-center gap-1 hover:bg-sky-50 px-3 py-1 rounded-full transition-colors">
                  <Plus className="w-4 h-4" /> Add Medicine
                </button>
              </div>

              {medicines.map((med, index) => (
                <div key={index} className="grid grid-cols-12 gap-4 items-end bg-white border border-gray-200 p-4 rounded-2xl relative">
                  <div className="col-span-12 md:col-span-4">
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Name</label>
                    <input type="text" required value={med.name} onChange={(e) => handleChange(index, 'name', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary text-sm" placeholder="e.g. Paracetamol" />
                  </div>
                  <div className="col-span-6 md:col-span-3">
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Dosage</label>
                    <input type="text" required value={med.dosage} onChange={(e) => handleChange(index, 'dosage', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary text-sm" placeholder="e.g. 500mg" />
                  </div>
                  <div className="col-span-6 md:col-span-3">
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Frequency</label>
                    <select value={med.frequency} onChange={(e) => handleChange(index, 'frequency', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary text-sm">
                      <option>Morning</option>
                      <option>Afternoon</option>
                      <option>Evening</option>
                      <option>Night</option>
                      <option>Twice a day</option>
                      <option>Thrice a day</option>
                    </select>
                  </div>
                  <div className="col-span-10 md:col-span-1">
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Days</label>
                    <input type="number" required min="1" value={med.days} onChange={(e) => handleChange(index, 'days', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary text-sm" />
                  </div>
                  <div className="col-span-2 md:col-span-1 flex justify-end pb-1">
                    {medicines.length > 1 && (
                      <button type="button" onClick={() => handleRemoveMedicine(index)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Instructions (Diet, Advice, etc.)</label>
              <textarea
                rows="3"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary resize-none"
                placeholder="e.g. Take after meals. Drink plenty of water."
              ></textarea>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-primary hover:bg-sky-600 text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : 'Save Prescription'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default WritePrescription;
