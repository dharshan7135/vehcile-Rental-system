import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [vehiclesRes, bookingsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/vehicles'),
        axios.get('http://localhost:5000/api/bookings')
      ]);
      
      setVehicles(vehiclesRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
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

  const stats = {
    totalVehicles: vehicles.length,
    availableVehicles: vehicles.filter(v => v.available).length,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    revenue: bookings.reduce((sum, booking) => sum + (booking.total_amount || 0), 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

        {/* Tab Navigation */}
        <div className="card mb-8">
          <div className="flex border-b">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'vehicles', label: 'Vehicles' },
              { id: 'bookings', label: 'Bookings' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid md:grid-cols-5 gap-6">
              <div className="card text-center">
                <h3 className="text-2xl font-bold text-blue-600">{stats.totalVehicles}</h3>
                <p className="text-gray-600">Total Vehicles</p>
              </div>
              <div className="card text-center">
                <h3 className="text-2xl font-bold text-green-600">{stats.availableVehicles}</h3>
                <p className="text-gray-600">Available</p>
              </div>
              <div className="card text-center">
                <h3 className="text-2xl font-bold text-blue-600">{stats.totalBookings}</h3>
                <p className="text-gray-600">Total Bookings</p>
              </div>
              <div className="card text-center">
                <h3 className="text-2xl font-bold text-yellow-600">{stats.pendingBookings}</h3>
                <p className="text-gray-600">Pending</p>
              </div>
              <div className="card text-center">
                <h3 className="text-2xl font-bold text-emerald-600">${stats.revenue.toFixed(2)}</h3>
                <p className="text-gray-600">Revenue</p>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Recent Bookings</h2>
              <div className="space-y-4">
                {bookings.slice(0, 5).map(booking => (
                  <div key={booking._id || booking.id} className="flex items-center justify-between border-b pb-4">
                    <div>
                      <p className="font-medium">{booking.name}</p>
                      <p className="text-sm text-gray-600">{booking.make} {booking.model}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${booking.total_amount}</p>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Vehicle Management</h2>
            <div className="space-y-4">
              {vehicles.map(vehicle => (
                <div key={vehicle._id || vehicle.id} className="flex items-center justify-between border-b pb-4">
                  <div className="flex items-center space-x-4">
                    <img
                      src={vehicle.image_url || 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      className="w-16 h-12 object-cover rounded"
                    />
                    <div>
                      <h3 className="font-bold">{vehicle.make} {vehicle.model} ({vehicle.year})</h3>
                      <p className="text-sm text-gray-600">{vehicle.type} • {vehicle.seats} seats</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${vehicle.price_per_day}/day</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      vehicle.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {vehicle.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Booking Management</h2>
            <div className="space-y-4">
              {bookings.map(booking => (
                <div key={booking.id} className="flex items-center justify-between border-b pb-4">
                  <div>
                    <p className="font-medium">{booking.name}</p>
                    <p className="text-sm text-gray-600">{booking.email}</p>
                    <p className="text-sm text-gray-600">{booking.make} {booking.model}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${booking.total_amount}</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;