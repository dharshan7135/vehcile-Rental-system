import React from 'react';
import { Link } from 'react-router-dom';

const VehicleCard = ({ vehicle }) => {
  const features = Array.isArray(vehicle.features) ? vehicle.features : [];

  return (
    <div className="card hover:scale-105 transform transition-all duration-300">
      <div className="relative">
        <img
          src={vehicle.image_url || 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-48 object-cover rounded-lg mb-4"
        />
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            vehicle.available 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {vehicle.available ? 'Available' : 'Unavailable'}
          </span>
        </div>
      </div>
      
      <div className="space-y-3">
        <h3 className="text-xl font-bold text-gray-800">
          {vehicle.make} {vehicle.model} ({vehicle.year})
        </h3>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
            {vehicle.type}
          </span>
          <span className="text-2xl font-bold text-blue-600">
            ${vehicle.price_per_day}/day
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
          <div className="flex items-center">
            <span className="mr-1">⛽</span>
            {vehicle.fuel_type}
          </div>
          <div className="flex items-center">
            <span className="mr-1">⚙️</span>
            {vehicle.transmission}
          </div>
          <div className="flex items-center">
            <span className="mr-1">👥</span>
            {vehicle.seats} seats
          </div>
        </div>
        
        {features.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {features.slice(0, 3).map((feature, index) => (
              <span
                key={`${vehicle._id || vehicle.id}-feature-${index}`}
                className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
              >
                {feature}
              </span>
            ))}
            {features.length > 3 && (
              <span className="text-xs text-gray-500">
                +{features.length - 3} more
              </span>
            )}
          </div>
        )}
        
        <Link
          to={`/vehicles/${vehicle._id || vehicle.id}`}
          className="block w-full text-center btn-primary mt-4"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default VehicleCard;