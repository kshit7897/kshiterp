import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/data';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (api.authenticate(username, password)) {
      localStorage.setItem('user_session', JSON.stringify({ username, role: username === 'admin' ? 'ADMIN' : 'STAFF' }));
      navigate('/');
    } else {
      alert('Invalid Credentials. Try admin/admin or staff/staff');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-blue-100 text-sm">Gurukrupa ERP System</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-blue-100 text-xs font-bold uppercase mb-2">Username</label>
            <input 
              type="text" 
              className="w-full bg-white/20 border border-blue-400/30 rounded-lg p-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-blue-100 text-xs font-bold uppercase mb-2">Password</label>
            <input 
              type="password" 
              className="w-full bg-white/20 border border-blue-400/30 rounded-lg p-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button className="w-full bg-white text-blue-900 font-bold py-3 rounded-lg shadow-lg hover:bg-blue-50 transition-colors">
            Sign In
          </button>
        </form>
        
        <p className="text-center text-blue-200/60 text-xs mt-6">v1.0.0 Internal Build</p>
      </div>
    </div>
  );
};

export default Login;