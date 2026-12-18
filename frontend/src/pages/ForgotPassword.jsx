import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset, resetPassword, verifyPasswordResetCode } from '../services/authService';

const passwordRules = [
  { label: 'At least 5 characters', valid: (value) => value.length >= 5 },
  { label: 'Starts with an uppercase letter', valid: (value) => /^[A-Z]/.test(value) },
  { label: 'Contains at least one number', valid: (value) => /\d/.test(value) },
  { label: 'Contains at least one special character', valid: (value) => /[^A-Za-z0-9\s]/.test(value) },
];

export default function ForgotPassword() {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (step === 'password') {
      const failedRule = passwordRules.find((rule) => !rule.valid(newPassword));
      if (failedRule) {
        setError(`Password requirement not met: ${failedRule.label}.`);
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (step === 'email') {
        const response = await requestPasswordReset(email.trim().toLowerCase());
        setNotice(response.message || 'If an account exists for this email, a reset code has been sent.');
        setStep('otp');
      } else if (step === 'otp') {
        const response = await verifyPasswordResetCode(email.trim().toLowerCase(), otp.trim());
        setResetToken(response.resetToken);
        setNotice(response.message || 'Email verified. Choose a new password.');
        setStep('password');
      } else {
        const response = await resetPassword({ email: email.trim().toLowerCase(), resetToken, newPassword });
        setNotice(response.message || 'Password reset successfully.');
        setStep('done');
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not complete this request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const titles = {
    email: ['Forgot password?', 'Enter the email address linked to your account.'],
    otp: ['Check your email', `Enter the 6-digit reset code sent to ${email}.`],
    password: ['Choose a new password', 'Create a secure password for your account.'],
    done: ['Password updated', 'Your password has been changed successfully.'],
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-28 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(129,140,248,0.22),_transparent_35%),radial-gradient(circle_at_bottom,_rgba(168,85,247,0.18),_transparent_30%)]" />
      <section className="relative w-full max-w-xl rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-[0_30px_80px_rgba(15,23,42,0.8)] backdrop-blur-xl sm:p-8 lg:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-xl font-bold text-white shadow-lg shadow-indigo-500/30">I</div>
          <p className="mt-5 text-sm font-medium uppercase tracking-[0.25em] text-indigo-300">Account recovery</p>
          <h1 className="mt-2 text-3xl font-bold text-white">{titles[step][0]}</h1>
          <p className="mt-3 text-sm text-slate-400">{titles[step][1]}</p>
        </div>

        {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{notice}</p>}

        {step !== 'done' ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            {step === 'email' && <div>
              <label htmlFor="reset-email" className="mb-2 block text-sm font-medium text-slate-300">Email address</label>
              <input id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value.replace(/[\p{Cc}]/gu, ''))} required maxLength={254} autoComplete="email" placeholder="Enter your email" className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
            </div>}
            {step === 'otp' && <div>
              <label htmlFor="reset-otp" className="mb-2 block text-sm font-medium text-slate-300">6-digit reset code</label>
              <input id="reset-otp" type="text" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} required pattern="\d{6}" maxLength={6} placeholder="Enter reset code" className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
            </div>}
            {step === 'password' && <>
              <div>
                <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-slate-300">New password</label>
                <input id="new-password" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required autoComplete="new-password" className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
                <p className="mt-2 text-xs leading-5 text-slate-400">At least 5 characters, uppercase first letter, one number, and one special character.</p>
              </div>
              <div>
                <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-slate-300">Confirm new password</label>
                <input id="confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required autoComplete="new-password" className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
            </>}
            <button type="submit" disabled={isSubmitting} className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? 'Please wait...' : step === 'email' ? 'Send Otp' : step === 'otp' ? 'Verify code' : 'Reset password'}
            </button>
            {step === 'otp' && <button type="button" onClick={() => { setStep('email'); setOtp(''); setNotice(''); setError(''); }} className="w-full text-sm font-medium text-indigo-300 hover:text-white">Use a different email</button>}
          </form>
        ) : <Link to="/login" className="block rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3.5 text-center font-semibold text-white shadow-lg shadow-indigo-500/30">Back to login</Link>}

        {step !== 'done' && <p className="mt-6 text-center text-sm text-slate-400">Remember your password? <Link to="/login" className="font-semibold text-indigo-300 hover:text-white">Back to login</Link></p>}
      </section>
    </main>
  );
}
