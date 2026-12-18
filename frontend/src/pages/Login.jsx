
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  setTokenExpiration,
  saveUserToLocal,
  writeAuthToken,
} from '../domAuth/session';
import { loginUser } from '../services/authService';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authenticatedRole, setAuthenticatedRole] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitizedValue = name === 'email' ? value.replace(/[\p{Cc}]/gu, '') : value;
    setFormData((current) => ({ ...current, [name]: sanitizedValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);
    try {
      const data = await loginUser({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      const userRole = data.user?.role || 'student';
      setAuthenticatedRole(userRole);
      const expirationTime = Date.now() + 15 * 60 * 1000;

      writeAuthToken();
      setTokenExpiration(expirationTime);

      const userData = {
        name: data.user?.name,
        email: data.user?.email,
        role: userRole,
      };

      saveUserToLocal(userData);
      window.dispatchEvent(new Event('auth-change'));

      setSuccess(userRole === 'admin' ? 'Admin login successful!' : 'Login successful!');
      setError('');

      const redirectPath = userData.role === 'admin' ? '/admin-dashboard' : '/student-dashboard';
      setTimeout(() => navigate(redirectPath), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
      setSuccess('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(129,140,248,0.22),_transparent_35%),radial-gradient(circle_at_bottom,_rgba(168,85,247,0.18),_transparent_30%)]" />

      <div className="relative w-full max-w-xl overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/80 shadow-[0_30px_80px_rgba(15,23,42,0.8)] backdrop-blur-xl p-6 sm:p-8 lg:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-xl font-bold text-white shadow-lg shadow-indigo-500/30">
            I
          </div>
          <p className="mt-5 text-sm font-medium uppercase tracking-[0.25em] text-indigo-300">Welcome back</p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            {authenticatedRole === 'admin' ? 'Admin' : 'Sign in to your account'}
          </h2>
        </div>

        <p className="mb-6 text-center text-sm text-slate-400">
          Sign in to access your account and internship dashboard.
        </p>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Email address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              required
              maxLength={254}
              autoComplete="email"
              onChange={handleChange}
              placeholder="Enter your email"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                required
                autoComplete="current-password"
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 pr-12 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-300 hover:text-white"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="flex items-center text-sm">
            <label className="flex items-center gap-2 text-slate-400">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500" />
              Remember me
            </label>
            <Link to="/forgot-password" className="ml-auto font-semibold text-indigo-300 hover:text-white">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.01] hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don’t have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-300 hover:text-white">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

