import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsAvailable, setBookingsAvailable] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/bookings/my-bookings');
      setBookings(response.data);
    } catch (error) {
      // If the backend returns 501 Not Implemented (e.g., bookings still on SQLite while running Mongo),
      // show a friendly notice instead of a generic failure.
      if (error?.response?.status === 501) {
        console.info('Bookings API not implemented on this server (501)');
        setBookingsAvailable(false);
        toast('Bookings are currently unavailable', { icon: 'ℹ️' });
      } else {
        console.error('Error fetching bookings:', error);
        toast.error('Failed to load bookings');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <h3 className="text-2xl font-bold text-blue-600">{bookings.length}</h3>
            <p className="text-gray-600">Total Bookings</p>
          </div>
          <div className="card text-center">
            <h3 className="text-2xl font-bold text-green-600">
              {bookings.filter(b => b.status === 'confirmed').length}
            </h3>
            <p className="text-gray-600">Confirmed</p>
          </div>
          <div className="card text-center">
            <h3 className="text-2xl font-bold text-yellow-600">
              {bookings.filter(b => b.status === 'pending').length}
            </h3>
            <p className="text-gray-600">Pending</p>
          </div>
          <div className="card text-center">
            <h3 className="text-2xl font-bold text-red-600">
              {bookings.filter(b => b.status === 'cancelled').length}
            </h3>
            <p className="text-gray-600">Cancelled</p>
          </div>
        </div>

        {/* Bookings List */}
        <div className="card">
          <h2 className="text-xl font-bold mb-6">My Bookings</h2>
          
          {loading ? (
            <div className="text-center py-8">Loading bookings...</div>
          ) : !bookingsAvailable ? (
            <div className="text-center py-8 text-gray-600">
              <p className="text-lg font-medium">Bookings are currently unavailable.</p>
              <p className="mt-2">This instance is running with a MongoDB backend while the bookings functionality still uses SQLite. Please enable or migrate bookings to MongoDB.</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No bookings found</p>
              <a href="/vehicles" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">
                Browse Vehicles
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map(booking => (
                <div key={booking.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img
                        src={booking.image_url || 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'}
                        alt={`${booking.make} ${booking.model}`}
                        className="w-16 h-12 object-cover rounded"
                      />
                      <div>
                        <h3 className="font-bold">{booking.make} {booking.model} ({booking.year})</h3>
                        <p className="text-sm text-gray-600">{booking.type}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">${booking.total_amount}</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;