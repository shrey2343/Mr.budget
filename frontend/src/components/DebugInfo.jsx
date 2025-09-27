import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';

export const DebugInfo = () => {
  const { user, isAuthenticated, token } = useAuth();
  const [apiStatus, setApiStatus] = useState('checking...');
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await api.get('/health');
        setApiStatus('✅ Connected');
        setApiError(null);
      } catch (error) {
        setApiStatus('❌ Failed');
        setApiError(error.message);
      }
    };

    checkAPI();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg p-4 shadow-lg max-w-sm">
      <h3 className="font-bold text-sm mb-2">Debug Info</h3>
      <div className="space-y-1 text-xs">
        <div><strong>Auth Status:</strong> {isAuthenticated ? '✅ Authenticated' : '❌ Not authenticated'}</div>
        <div><strong>User:</strong> {user ? user.name : 'None'}</div>
        <div><strong>Token:</strong> {token ? '✅ Present' : '❌ Missing'}</div>
        <div><strong>API Status:</strong> {apiStatus}</div>
        {apiError && <div><strong>API Error:</strong> {apiError}</div>}
        <div><strong>API URL:</strong> {import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}</div>
      </div>
    </div>
  );
};
