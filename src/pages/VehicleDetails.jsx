import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const VehicleDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  const fetchVehicle = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/vehicles/${id}`);
      setVehicle(response.data);
    } catch (error) {
      console.error('Error fetching vehicle:', error);
      toast.error('Vehicle not found');
      navigate('/vehicles');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading vehicle details...</div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Vehicle not found</div>
      </div>
    );
  }

  const features = Array.isArray(vehicle.features) ? vehicle.features : [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <Link to="/vehicles" className="text-blue-600 hover:text-blue-700 mb-6 inline-flex items-center">
          ← Back to Vehicles
        </Link>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Vehicle Image and Info */}
          <div>
            <img
              src={vehicle.image_url || 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="w-full h-64 md:h-96 object-cover rounded-lg shadow-lg"
            />
            
            <div className="card mt-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-4">
                {vehicle.make} {vehicle.model} ({vehicle.year})
              </h1>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <span className="text-gray-600">Type:</span>
                  <span className="ml-2 font-medium">{vehicle.type}</span>
                </div>
                <div>
                  <span className="text-gray-600">Fuel:</span>
                  <span className="ml-2 font-medium">{vehicle.fuel_type}</span>
                </div>
                <div>
                  <span className="text-gray-600">Transmission:</span>
                  <span className="ml-2 font-medium">{vehicle.transmission}</span>
                </div>
                <div>
                  <span className="text-gray-600">Seats:</span>
                  <span className="ml-2 font-medium">{vehicle.seats}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-bold mb-3">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {features.map((feature, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-3xl font-bold text-blue-600">
                ${vehicle.price_per_day}/day
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div>
            <div className="card">
              <h2 className="text-2xl font-bold mb-6">Book This Vehicle</h2>
              
              <div className="space-y-4">
                <p className="text-gray-600">
                  To book this vehicle, please {!user ? 'login first' : 'proceed to booking'}.
                </p>
                
                {user ? (
                  <Link
                    to={`/booking/${vehicle._id || vehicle.id}`}
                    className="block w-full text-center btn-primary"
                  >
                    Book Now
                  </Link>
                ) : (
                  <div className="space-y-3">
                    <Link
                      to="/login"
                      className="block w-full text-center btn-primary"
                    >
                      Login to Book
                    </Link>
                    <Link
                      to="/register"
                      className="block w-full text-center btn-outline"
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;