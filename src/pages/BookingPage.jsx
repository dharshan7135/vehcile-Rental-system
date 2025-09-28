import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const BookingPage = () => {
  const params = useParams();
  const vehicleId = params.vehicleId || params._id || params.id;
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [vehicle, setVehicle] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [bookingData, setBookingData] = useState({
    startDate: '',
    endDate: '',
    notes: ''
  });

  

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        if (vehicleId) {
          const response = await axios.get(`http://localhost:5000/api/vehicles/${vehicleId}`);
          setVehicle(response.data);
        } else {
          const stored = localStorage.getItem('selectedVehicle');
          if (stored) setVehicle(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Error fetching vehicle:', error);
        toast.error('Vehicle not found');
        navigate('/vehicles');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();

    const storedCustomer = localStorage.getItem('selectedCustomer');
    if (storedCustomer) {
      try {
        setSelectedCustomer(JSON.parse(storedCustomer));
      } catch {
        // ignore parse errors
      }
    }
  }, [vehicleId, user, navigate]);

  

  const calculateDays = () => {
    if (!bookingData.startDate || !bookingData.endDate) return 0;
    const start = new Date(bookingData.startDate);
    const end = new Date(bookingData.endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    const days = calculateDays();
    return days * (vehicle?.price_per_day || 0);
  };

  const handleCreateBooking = async () => {
    if (!bookingData.startDate || !bookingData.endDate) {
      toast.error('Please select valid dates');
      return;
    }

    setCreating(true);

    try {
      await axios.post('http://localhost:5000/api/bookings', {
        vehicle_id: vehicleId,
        start_date: bookingData.startDate,
        end_date: bookingData.endDate,
        notes: bookingData.notes
      });

      toast.success('Booking created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create booking');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading booking details...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-8">Complete Your Booking</h1>

        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">Vehicle Details</h2>
          <div className="flex items-center space-x-4">
            <img
              src={vehicle?.image_url || 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'}
              alt={`${vehicle?.make} ${vehicle?.model}`}
              className="w-24 h-16 object-cover rounded-lg"
            />
            <div>
              <h3 className="font-bold">{vehicle?.make} {vehicle?.model} ({vehicle?.year})</h3>
              <p className="text-gray-600">{vehicle?.type}</p>
              <p className="text-blue-600 font-bold">${vehicle?.price_per_day}/day</p>
            </div>
          </div>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">Customer Information</h2>
          <div className="space-y-3">
            {user ? (
              <>
                <div>
                  <span className="text-gray-600">Name:</span>
                  <span className="ml-2 font-medium">{user?.name}</span>
                </div>
                <div>
                  <span className="text-gray-600">Email:</span>
                  <span className="ml-2 font-medium">{user?.email}</span>
                </div>
              </>
            ) : selectedCustomer ? (
              <>
                <div>
                  <span className="text-gray-600">Name:</span>
                  <span className="ml-2 font-medium">{selectedCustomer.fullName}</span>
                </div>
                <div>
                  <span className="text-gray-600">Contact:</span>
                  <span className="ml-2 font-medium">{selectedCustomer.contactNumber}</span>
                </div>
                <div>
                  <span className="text-gray-600">Email:</span>
                  <span className="ml-2 font-medium">{selectedCustomer.email}</span>
                </div>
              </>
            ) : (
              <div className="text-sm text-gray-600">No customer selected. Please add customer details before booking.</div>
            )}
          </div>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">Rental Period</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={bookingData.startDate}
                onChange={(e) => setBookingData({...bookingData, startDate: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={bookingData.endDate}
                onChange={(e) => setBookingData({...bookingData, endDate: e.target.value})}
                min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">Booking Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Duration:</span>
              <span className="font-medium">{calculateDays()} days</span>
            </div>
            <div className="flex justify-between">
              <span>Daily Rate:</span>
              <span className="font-medium">${vehicle?.price_per_day}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-3">
              <span>Total Amount:</span>
              <span>${calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Payment</h2>
          <p className="text-gray-600 mb-4">
            Payment integration with Stripe/PayPal would be implemented here.
              For this demo, clicking Proceed to Payment will create the booking.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={handleCreateBooking}
              disabled={creating || calculateDays() <= 0}
              className="w-full btn-primary disabled:opacity-50"
            >
              {creating ? 'Processing...' : `Proceed to Payment - $${calculateTotal().toFixed(2)}`}
            </button>
            
            <button
              onClick={() => navigate(`/vehicles/${vehicleId}`)}
              className="w-full btn-outline"
            >
              Back to Vehicle Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;