import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAllUserData, saveUserToLocal } from '../domAuth/session';
import { getAdminProfile } from '../services/adminService';

export default function AdminProfile() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const response = await getAdminProfile();

        if (response?.admin) {
          setAdmin(response.admin);
          saveUserToLocal(response.admin);
        }
      } catch (err) {
        console.error('Failed to fetch admin profile:', err);
        setError('Unable to load admin details. Please login again.');
        clearAllUserData();
        navigate('/login', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchAdminProfile();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(45,212,191,0.16),_transparent_28%),linear-gradient(180deg,#010d18_0%,#071b26_100%)] px-6 text-slate-200">
        <div className="rounded-2xl border border-cyan-500/20 bg-slate-900/80 px-8 py-5 text-lg font-medium shadow-2xl shadow-cyan-950/40">
          Loading admin profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(45,212,191,0.16),_transparent_28%),linear-gradient(180deg,#010d18_0%,#071b26_100%)] text-slate-100">
      <aside className="fixed left-0 top-[72px] hidden h-[calc(100vh-72px)] w-[260px] border-r border-cyan-500/10 bg-slate-950/90 px-4 py-6 shadow-2xl shadow-cyan-950/30 backdrop-blur-sm md:block">
        <div className="mb-7 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-teal-500 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/30">P</div>
          <span className="text-xl font-bold text-cyan-300">Portal</span>
        </div>
        <div className="mb-6 rounded-2xl border border-cyan-500/10 bg-white/5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 via-teal-300 to-emerald-200 font-bold text-slate-900">
            {admin?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <p className="mt-3 truncate text-sm font-semibold text-white">{admin?.name || 'Admin'}</p>
          <p className="truncate text-xs text-slate-400">{admin?.email || ''}</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-cyan-300">Administrator</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin-dashboard')}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          <span className="text-lg text-cyan-200">◫</span>
          Dashboard
        </button>
        <div className="mt-2 flex w-full items-center gap-3 rounded-xl bg-[#10293f] px-3 py-3 text-sm font-semibold text-white ring-1 ring-cyan-400/20">
          <span className="text-lg text-cyan-200">◉</span>
          Admin Profile
        </div>
      </aside>

      <main className="px-4 pb-12 pt-24 md:ml-[260px] md:px-8 md:pt-28">
        <div className="mx-auto max-w-6xl">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/10 bg-slate-900/70 p-5 shadow-lg shadow-black/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Account settings</p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Admin Profile</h1>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin-dashboard')}
              className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20"
            >
              Back to Dashboard
            </button>
          </header>

          {error ? (
            <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200">{error}</div>
          ) : admin ? (
            <section className="overflow-hidden rounded-3xl border border-cyan-500/10 bg-slate-900/80 shadow-xl shadow-black/10">
              <div className="border-b border-cyan-500/10 bg-gradient-to-r from-sky-950/70 via-cyan-950/40 to-slate-900 p-6 sm:p-8">
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-500 text-4xl font-bold text-slate-950 shadow-lg shadow-cyan-500/20">
                    {admin.name ? admin.name.charAt(0).toUpperCase() : 'A'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">Profile overview</p>
                    <h2 className="mt-2 truncate text-2xl font-bold text-white sm:text-3xl">{admin.name}</h2>
                    <p className="mt-1 break-all text-sm text-slate-300">{admin.email}</p>
                  </div>
                  <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-cyan-200 sm:ml-auto">
                    {admin.role || 'admin'}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
                <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Full name</p>
                  <p className="mt-2 text-lg font-semibold text-white">{admin.name || '—'}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Email address</p>
                  <p className="mt-2 break-all text-lg font-semibold text-cyan-100">{admin.email || '—'}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Account role</p>
                  <p className="mt-2 text-lg font-semibold capitalize text-violet-200">{admin.role || 'admin'}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Member since</p>
                  <p className="mt-2 text-lg font-semibold text-white">{admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '—'}</p>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </main>
      </div>
  );
}
