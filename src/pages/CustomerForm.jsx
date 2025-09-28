import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const phoneRegex = /^\+?[0-9]{7,15}$/; // basic international phone validation

const CustomerForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    contactNumber: '',
    email: '',
    address: '',
    drivingLicense: '',
    altId: '',
  });

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.fullName.trim()) return 'Full Name is required';
    if (!phoneRegex.test(form.contactNumber)) return 'Enter a valid contact number';
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return 'Enter a valid email';
    if (!form.drivingLicense.trim()) return 'Driving License Number is required';
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.error(err);

    // Save to localStorage so other pages can access selected customer
    localStorage.setItem('selectedCustomer', JSON.stringify(form));
    toast.success('Customer saved');
    navigate('/select-vehicle');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-3xl font-bold mb-6">Customer Information</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Full Name</label>
            <input name="fullName" value={form.fullName} onChange={handleChange} required className="input-field w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Contact Number</label>
            <input name="contactNumber" value={form.contactNumber} onChange={handleChange} required className="input-field w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Email ID</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} required className="input-field w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Address</label>
            <input name="address" value={form.address} onChange={handleChange} className="input-field w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Driving License Number</label>
            <input name="drivingLicense" value={form.drivingLicense} onChange={handleChange} required className="input-field w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Alternate ID Proof (Aadhaar/Passport)</label>
            <input name="altId" value={form.altId} onChange={handleChange} className="input-field w-full" />
          </div>

          <div className="flex justify-end space-x-3">
            <button type="submit" className="btn-primary">Continue to Vehicle Selection</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;
