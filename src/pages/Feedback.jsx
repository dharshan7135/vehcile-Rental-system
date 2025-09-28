import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Feedback = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', message: '', rating: 5 });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // If user is logged in, prefill name/email and keep them in the form
    if (user) {
      setForm(prev => ({ ...prev, name: user.name || '', email: user.email || '' }));
    }
  }, [user]);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Client-side validation: if user is logged in, require all fields
      if (user) {
        if (!form.name || !form.email || !form.message || !form.rating) {
          toast.error('Please complete all fields before submitting');
          setSubmitting(false);
          return;
        }
      } else {
        // For anonymous users, message is required
        if (!form.message) {
          toast.error('Please enter a message');
          setSubmitting(false);
          return;
        }
      }

      await axios.post('http://localhost:5000/api/feedback', form);
      toast.success('Thanks for your feedback!');
      setForm({ name: '', email: '', message: '', rating: 5 });
    } catch (err) {
      console.error('Feedback submit error:', err);
      toast.error('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="card">
          <h1 className="text-2xl font-bold mb-4">Leave Feedback</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name{user ? '' : ' (optional)'}</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-field w-full" required={!!user} disabled={!!user} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email{user ? '' : ' (optional)'}</label>
              <input name="email" value={form.email} onChange={handleChange} className="input-field w-full" type="email" required={!!user} disabled={!!user} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea name="message" value={form.message} onChange={handleChange} required={!!user} className="input-field w-full h-32" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
              <select name="rating" value={form.rating} onChange={handleChange} className="input-field w-32" required={!!user}>
                {[5,4,3,2,1].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <button type="submit" disabled={submitting} className="btn-primary w-full">{submitting ? 'Sending...' : 'Send Feedback'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
