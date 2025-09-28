import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const features = [
    {
      title: 'Wide Selection',
      description: 'Choose from hundreds of vehicles including economy, luxury, and specialty cars.',
      icon: '🚗'
    },
    {
      title: 'Best Prices',
      description: 'Competitive rates with no hidden fees. What you see is what you pay.',
      icon: '💰'
    },
    {
      title: '24/7 Support',
      description: 'Our customer support team is available around the clock to assist you.',
      icon: '🛠️'
    },
    {
      title: 'Easy Booking',
      description: 'Book your vehicle in just a few clicks with our streamlined process.',
      icon: '📱'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Rent Your Perfect Car
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Discover the freedom of the road with our premium vehicle rental service. 
            Quality cars, competitive prices, and exceptional service.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            <Link to="/vehicles" className="btn-secondary inline-block">
              Browse Vehicles
            </Link>
            <Link to="/register" className="btn-outline border-white text-white hover:bg-white hover:text-blue-600 inline-block">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Hit the Road?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers who have trusted us with their travel needs. 
            Start your journey today!
          </p>
          <Link to="/vehicles" className="btn-primary text-lg px-8 py-3">
            Book Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;