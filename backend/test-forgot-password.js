// Test script for forgot password endpoint
import fetch from 'node-fetch';

const testForgotPassword = async () => {
  try {
    console.log('Testing forgot password endpoint...');
    
    const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com'
      })
    });
    
    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', data);
    
    if (response.ok) {
      console.log('✅ Forgot password endpoint is working');
    } else {
      console.log('❌ Forgot password endpoint failed');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

testForgotPassword();
