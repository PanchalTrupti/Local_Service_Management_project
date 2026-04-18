import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

async function testAPI() {
  try {
    console.log('Testing API...');
    const response = await api.get('/services');
    console.log('Success!');
    console.log('Response:', response);
    console.log('Data:', response.data);
    console.log('Services count:', response.data.data?.length || 0);
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testAPI();
