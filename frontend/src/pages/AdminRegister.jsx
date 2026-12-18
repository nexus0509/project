import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerAdminUser } from '../services/authService';

export default function AdminRegister() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const passwordRules = [
    { label: 'At least 5 characters', valid: formData.password.length >= 5 },
    { label: 'Starts with a capital letter (A–Z)', valid: /^[A-Z]/.test(formData.password) },
    { label: 'Contains at least one number', valid: /\d/.test(formData.password) },
    { label: 'Contains at least one special character', valid: /[^A-Za-z0-9\s]/.test(formData.password) },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitizedValue = name === 'name' ? value.replace(/[<>\p{Cc}]/gu, '') : value;
    setFormData((current) => ({ ...current, [name]: sanitizedValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const failedRule = passwordRules.find((rule) => !rule.valid);
    if (failedRule) {
      setError(`Password requirement not met: ${failedRule.label}.`);
      return;
    }

    try {
      const data = await registerAdminUser({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
      });
      setSuccess(data.message);
      setError('');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Admin registration failed');
      setSuccess('');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-6">Create Admin Account</h2>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 text-sm rounded-lg">{error}</div>}
        {success && <div className="mb-4 p-3 bg-green-100 text-green-700 text-sm rounded-lg">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input type="text" name="name" value={formData.name} required onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" name="email" value={formData.email} required onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} required minLength={5} onChange={handleChange} className="w-full px-4 py-2 pr-16 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600 hover:text-blue-800 focus:outline-none">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="mt-3 space-y-1 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
              <p className="font-semibold text-slate-700 mb-1">Password Requirements:</p>
              {passwordRules.map((rule) => (
                <p key={rule.label} className={rule.valid ? 'font-medium text-green-600' : 'text-slate-400'}>
                  {rule.valid ? '✓' : '○'} {rule.label}
                </p>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition">
            Create Admin
          </button>
        </form>

        <p className="text-sm text-center text-slate-600 mt-4">
          Already have an account? <Link to="/login" className="text-blue-600 font-medium hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
}
