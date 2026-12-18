import React from 'react';
import { Link } from 'react-router-dom';

export default function ContactSupport() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-28 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300">Nexus SDR support</p>
          <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">Contact Support</h1>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">Need help with your account, an internship listing, or an application? Use the options below and include enough detail for the team to understand your request.</p>
        </header>

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-bold text-white">Chat with the admin</h2>
            <p className="mt-3 leading-7 text-slate-300">Sign in to your student account and use the floating chat button. Your messages and admin replies appear in the same chat. Chat history is automatically removed after 24 hours.</p>
            <Link to="/login" className="mt-5 inline-flex rounded-xl bg-cyan-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-cyan-400">Sign in to chat</Link>
          </article>
          <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-bold text-white">Email support</h2>
            <p className="mt-3 leading-7 text-slate-300">For account, application, certificate, or privacy questions, email the support contact. Do not send your password or full Aadhaar number by email.</p>
            <a href="mailto:shubham@gmail.com" className="mt-5 inline-flex rounded-xl border border-cyan-400/30 px-4 py-2.5 font-semibold text-cyan-100 hover:bg-cyan-500/10">shubham@gmail.com</a>
          </article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-xl font-bold text-white">What to include</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-300">
            <li>The email address registered to your account.</li>
            <li>The internship title or certificate number, if your question is about a specific record.</li>
            <li>A short description of what happened and the page where you saw it.</li>
          </ul>
          <p className="mt-4 text-sm leading-6 text-slate-400">For details about personal data and account security, read our <Link to="/privacy-policy" className="text-cyan-300 hover:text-white">Privacy Policy</Link> and <Link to="/security" className="text-cyan-300 hover:text-white">Security</Link> page.</p>
        </section>
      </div>
    </main>
  );
}
