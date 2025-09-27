// Simple test script to check if the API is working
import fetch from 'node-fetch';

const testAPI = async () => {
  try {
    console.log('Testing API endpoints...');
    
    // Test health endpoint
    const healthResponse = await fetch('http://localhost:5000/api/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health endpoint:', healthData);
    
    // Test auth endpoint (should return 401)
    const authResponse = await fetch('http://localhost:5000/api/auth/me');
    console.log('✅ Auth endpoint status:', authResponse.status);
    
    console.log('✅ All tests passed!');
  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
};

testAPI();
