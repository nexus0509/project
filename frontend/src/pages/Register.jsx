import React, { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, requestRegistrationEmailOtp, verifyRegistrationEmail } from '../services/authService';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const emailInputRef = useRef(null);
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
    if (name === 'email' && value.trim().toLowerCase() !== formData.email.trim().toLowerCase()) {
      setEmailVerified(false);
      setEmailOtpSent(false);
      setEmailOtp('');
      setSuccess('');
    }
    setFormData((current) => ({ ...current, [name]: sanitizedValue }));
  };

  const handleSendEmailOtp = async () => {
    const email = (emailInputRef.current?.value ?? formData.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address before requesting a verification code.');
      emailInputRef.current?.focus();
      return;
    }
    setFormData((current) => ({ ...current, email }));
    setError('');
    setSuccess('');
    setIsSendingEmailOtp(true);
    try {
      const response = await requestRegistrationEmailOtp(email);
      if (response.alreadyVerified) {
        setEmailVerified(true);
        setEmailOtpSent(false);
      } else {
        setEmailOtpSent(true);
      }
      setSuccess(response.message || 'A verification code has been sent to your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send the email verification code. Please try again.');
    } finally {
      setIsSendingEmailOtp(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!/^\d{6}$/.test(emailOtp)) {
      setError('Enter the 6-digit verification code from your email.');
      return;
    }
    setError('');
    setSuccess('');
    setIsVerifyingEmail(true);
    try {
      const email = (emailInputRef.current?.value ?? formData.email).trim().toLowerCase();
      const response = await verifyRegistrationEmail(email, emailOtp);
      setEmailVerified(true);
      setEmailOtpSent(false);
      setSuccess(response.message || 'Email verified successfully.');
    } catch (err) {
      setEmailVerified(false);
      setError(err.response?.data?.message || 'The verification code is invalid or expired. Request a new one.');
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!emailVerified) {
      setError('Please verify your email address with the OTP before registering.');
      setSuccess('');
      return;
    }

    const failedRule = passwordRules.find((rule) => !rule.valid);
    if (failedRule) {
      setError(`Password requirement not met: ${failedRule.label}.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await registerUser({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
      });
      setSuccess(data.message);
      setError('');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;
      setError(status >= 500
        ? 'Registration could not be completed because of a server or database issue. Please try again shortly.'
        : message || 'The registration server could not be reached. Check the backend connection and try again.');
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
          <p className="mt-5 text-sm font-medium uppercase tracking-[0.25em] text-indigo-300">Create account</p>
          <h2 className="mt-2 text-3xl font-bold text-white">Join Nexus SDR</h2>
        </div>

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
            <label className="mb-2 block text-sm font-medium text-slate-300">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              required
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Email address</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                name="email"
                ref={emailInputRef}
                value={formData.email}
                required
                onChange={handleChange}
                placeholder="Enter your email"
                className="min-w-0 flex-1 rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              {emailVerified ? (
                <div role="status" aria-label="Email verified" title="Email verified" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/10 text-xl font-bold text-emerald-300">
                  <span aria-hidden="true">{'\u2713'}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSendEmailOtp}
                  disabled={isSendingEmailOtp || isVerifyingEmail || isSubmitting}
                  className="shrink-0 rounded-2xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSendingEmailOtp ? 'Sending...' : emailOtpSent ? 'Resend code' : 'Verify email'}
                </button>
              )}
            </div>
            {emailOtpSent && !emailVerified && <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={emailOtp}
                onChange={(event) => setEmailOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                placeholder="Enter 6-digit code"
                aria-label="Email verification code"
                className="min-w-0 flex-1 rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="button"
                onClick={handleVerifyEmail}
                disabled={isVerifyingEmail || isSendingEmailOtp || isSubmitting}
                className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isVerifyingEmail ? 'Verifying...' : 'Confirm code'}
              </button>
            </div>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                required
                minLength={5}
                onChange={handleChange}
                placeholder="Create a password"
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

            <div className="mt-3 space-y-2 rounded-2xl border border-slate-700 bg-slate-950/50 p-3 text-xs text-slate-300">
              <p className="font-semibold text-slate-200">Password Requirements:</p>
              {passwordRules.map((rule) => (
                <p key={rule.label} className={rule.valid ? 'font-medium text-emerald-300' : 'text-slate-400'}>
                  {rule.valid ? '✓' : '○'} {rule.label}
                </p>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.01] hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-300 hover:text-white">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
