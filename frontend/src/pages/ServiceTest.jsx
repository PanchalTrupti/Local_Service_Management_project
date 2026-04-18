import { useEffect, useState } from 'react';
import { fetchServices } from '../services/api';

export default function ServiceTest() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function test() {
      setLoading(true);
      try {
        console.log('TEST: Fetching services...');
        const response = await fetchServices();
        console.log('TEST: Response received:', response);
        console.log('TEST: response.data:', response.data);
        console.log('TEST: response.data.data:', response.data?.data);
        
        const servicesArray = response.data?.data || response.data || [];
        console.log('TEST: Services array:', servicesArray);
        setServices(servicesArray);
      } catch (err) {
        console.error('TEST: Error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    test();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Service Test Component</h2>
      <p>Loading: {loading ? 'YES' : 'NO'}</p>
      <p>Error: {error || 'NONE'}</p>
      <p>Services count: {services.length}</p>
      {services.length > 0 ? (
        <ul>
          {services.map(s => (
            <li key={s._id}>{s.title} (${s.price})</li>
          ))}
        </ul>
      ) : (
        <p style={{ color: 'red' }}>NO SERVICES DISPLAYED</p>
      )}
    </div>
  );
}
