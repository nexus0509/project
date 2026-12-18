import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="relative min-h-[80vh] overflow-hidden bg-slate-950 px-4 py-12 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.28),transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.2),transparent_35%)]" />
      <div className="absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-[120px]" />
      <div className="absolute bottom-10 right-10 h-52 w-52 rounded-full bg-purple-500/15 blur-[100px]" />

      <div className="relative mx-auto flex min-h-[70vh] max-w-5xl items-center justify-center">
        <div className="group relative w-full max-w-xl rounded-[28px] border border-slate-800 bg-slate-900/80 p-8 text-center shadow-[0_25px_50px_rgba(15,23,42,0.75)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(79,70,229,0.35)] md:p-10">
          <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10 opacity-80" />
          <div className="relative">
            <div className="mb-6 inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-indigo-200">
              404 Error
            </div>

            <div className="mb-4 text-7xl font-black tracking-[-0.08em] text-transparent drop-shadow-[0_12px_30px_rgba(129,140,248,0.45)] sm:text-8xl bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text">
              404
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">Page not found</h1>
            <p className="mt-4 text-base leading-7 text-slate-300">
              The page you are trying to access does not exist, has been moved, or is temporarily unavailable.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition duration-200 hover:scale-[1.02] hover:from-indigo-400 hover:to-purple-500"
              >
                Go to Home
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-950/80 px-6 py-3 text-sm font-semibold text-slate-200 transition duration-200 hover:border-indigo-400 hover:text-white"
              >
                Learn more
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
