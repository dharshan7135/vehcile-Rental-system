import 'dotenv/config';
import axios from 'axios';

(async ()=>{
  try{
    const login = await axios.post('http://localhost:5000/api/auth/login', { email: 'user@demo.com', password: 'user123' });
    const token = login.data.token;
    console.log('got token');
    const vres = await axios.get('http://localhost:5000/api/vehicles');
    const vehicle = vres.data[0];
    console.log('picked vehicle', vehicle._id || vehicle.id);
    const resp = await axios.post('http://localhost:5000/api/bookings', { vehicle_id: vehicle._id || vehicle.id, start_date: new Date().toISOString().split('T')[0], end_date: new Date(Date.now()+2*24*3600*1000).toISOString().split('T')[0], notes: 'Test booking' }, { headers: { Authorization: 'Bearer ' + token } });
    console.log('booking response', resp.data);
  } catch (e) {
    console.error('err', e.response ? e.response.data : e.message);
    process.exit(1);
  }
})();
