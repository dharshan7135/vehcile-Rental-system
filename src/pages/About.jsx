import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="card">
          <h1 className="text-3xl font-bold mb-4">About Us</h1>
          <p className="text-gray-700 mb-4">Welcome to our Vehicle Rental platform. We provide an easy way to find and book vehicles for your trips. Our mission is to make vehicle rental simple, reliable, and affordable.</p>

          <h2 className="text-xl font-semibold mt-6">Feedback</h2>
          <p className="text-gray-600 mb-4">We value your feedback. If you have suggestions or ran into issues, please let us know.</p>

          <Link to="/feedback" className="btn-primary">Leave Feedback</Link>
        </div>
      </div>
    </div>
  );
};

export default About;
