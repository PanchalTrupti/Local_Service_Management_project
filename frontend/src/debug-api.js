import axios from 'axios';

/**
 * Comprehensive test to verify the API response structure
 * Run this from the client side in browser console
 */

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Test the exact same way the app does it
async function testServicesAPI() {
  console.clear();
  console.log('%c=== SERVICES API TEST ===', 'font-size: 16px; font-weight: bold; color: #0066cc;');
  
  try {
    console.log('Calling fetchServices()...');
    const response = await api.get('/services', { params: {} });
    
    console.log('%c1. Full Response Object:', 'font-weight: bold; color: green;');
    console.log(response);
    
    console.log('%c2. response.data:', 'font-weight: bold; color: green;');
    console.log(response.data);
    console.log('Type:', typeof response.data);
    console.log('Is it an array?', Array.isArray(response.data));
    
    console.log('%c3. response.data.data:', 'font-weight: bold; color: green;');
    console.log(response.data?.data);
    console.log('Type:', typeof response.data?.data);
    console.log('Is it an array?', Array.isArray(response.data?.data));
    console.log('Length:', response.data?.data?.length);
    
    console.log('%c4. Checking data structure:');
    if (response.data?.data && Array.isArray(response.data.data)) {
      console.log('%c✓ CORRECT: Services are in response.data.data', 'color: green; font-weight: bold;');
      console.log('First service:', response.data.data[0]);
    } else if (Array.isArray(response.data)) {
      console.log('%c⚠ DIFFERENT: Services are in response.data directly', 'color: orange; font-weight: bold;');
      console.log('First service:', response.data[0]);
    } else {
      console.log('%c✗ ERROR: Could not find services array', 'color: red; font-weight: bold;');
    }
    
    console.log('%c5. response.data.meta:', 'font-weight: bold; color: green;');
    console.log(response.data?.meta);
    
  } catch (error) {
    console.error('%c✗ API ERROR:', 'color: red; font-weight: bold;');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
}

// Export for browser console
window.testServicesAPI = testServicesAPI;
console.log('%c📋 Run testServicesAPI() to test the API', 'color: blue; font-weight: bold; font-size: 14px;');
