import React from 'react';
import { Link } from 'react-router-dom';

const controls = [
  ['Account access', 'Student and admin areas require an authenticated account. Keep your password private and sign out on shared devices.'],
  ['Passwords and sessions', 'Passwords are stored as password hashes. Login sessions use protected, HTTP-only cookies, with secure cookie settings in production.'],
  ['Application documents', 'Aadhaar values and uploaded resumes are encrypted before they are stored. Only authorized admin application tools can access application records.'],
  ['Chat history', 'Student and admin chat messages are available to the student and authorized admins, then automatically expire after 24 hours.'],
];

export default function Security() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-28 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-indigo-300">Nexus SDR</p>
          <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">Security</h1>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">We use account controls and data protections to support safer internship applications and admin communication.</p>
        </header>

        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-800">
          <div className="divide-y divide-slate-800">
            {controls.map(([title, description]) => <article key={title} className="bg-slate-900/60 p-6"><h2 className="text-lg font-bold text-white">{title}</h2><p className="mt-2 leading-7 text-slate-300">{description}</p></article>)}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-cyan-500/15 bg-cyan-500/5 p-6">
          <h2 className="text-xl font-bold text-white">Protect your account</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-300">
            <li>Use a unique password and do not share it with anyone.</li>
            <li>Only upload documents required for your internship application.</li>
            <li>Contact support if you notice account activity or application data you do not recognize.</li>
          </ul>
          <p className="mt-4 text-sm text-slate-400">To report a concern, visit <Link to="/contact-support" className="text-cyan-300 hover:text-white">Contact Support</Link>. For information about data use and retention, read the <Link to="/privacy-policy" className="text-cyan-300 hover:text-white">Privacy Policy</Link>.</p>
        </section>
      </div>
    </main>
  );
}
