import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const VehicleSelection = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchVehicles(); }, []);

  const fetchVehicles = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/vehicles');
      setVehicles(res.data);
    } catch (err) {
      console.error('Error fetching vehicles', err);
      toast.error('Failed to load vehicles');
    } finally { setLoading(false); }
  };

  const handleSelect = (vehicle) => {
    // Save selection to localStorage and go to booking page
    localStorage.setItem('selectedVehicle', JSON.stringify(vehicle));
    toast.success('Vehicle selected');
    navigate(`/booking/${vehicle._id || vehicle.id}`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading vehicles...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">Select a Vehicle</h1>
        <div className="grid md:grid-cols-3 gap-4">
          {vehicles.map(v => (
            <div key={v._id || v.id} className="card">
              <img src={v.image_url} alt={`${v.make} ${v.model}`} className="w-full h-40 object-cover rounded" />
              <div className="p-3">
                <h3 className="font-bold">{v.make} {v.model}</h3>
                <p className="text-gray-600">{v.type} • {v.seats} seats</p>
                <p className="text-blue-600 font-bold mt-2">${v.price_per_day}/day</p>
                <div className="mt-3">
                  <button onClick={() => handleSelect(v)} className="btn-primary w-full">Select</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VehicleSelection;
