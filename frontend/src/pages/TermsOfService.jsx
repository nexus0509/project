import React from 'react';
import { Link } from 'react-router-dom';

const terms = [
  {
    title: 'Using Nexus SDR',
    text: 'These terms describe the basic rules for using Nexus SDR to browse internship listings, create a student account, submit applications, use learning resources, and communicate with the admin team. By using these services, you agree to follow these rules.',
  },
  {
    title: 'Accounts and accurate information',
    text: 'Keep your account details accurate and protect your sign-in credentials. Use your own account. Information and documents submitted with an internship application should be accurate and belong to you. Contact support if you need to correct account or application information.',
  },
  {
    title: 'Internship listings and applications',
    text: 'Listings describe the opportunities available on the site and may change over time. Review the role, domain, duration, work mode, eligibility, and other details before applying. Submitting an application does not guarantee selection, an interview, placement, or employment.',
  },
  {
    title: 'Application documents',
    text: 'Only submit information requested by the application form. You are responsible for ensuring that your resume and other application details are suitable to share for application administration. Do not upload unlawful, misleading, or harmful material.',
  },
  {
    title: 'Messages and support',
    text: 'Students may message the admin team through the chat feature. Keep messages relevant and respectful, and do not send passwords or unnecessary sensitive information. Chat history is automatically removed after 24 hours.',
  },
  {
    title: 'Certificates and learning resources',
    text: 'Certificates shown by the platform are subject to the applicable program and completion records. Certificate verification confirms only the information available in the verification record. Do not alter, misuse, or falsely represent certificates or site content.',
  },
  {
    title: 'Privacy and account security',
    text: 'Our Privacy Policy explains how account, application, and chat information is handled. The Security page describes safeguards and ways to protect your account. You are responsible for keeping your password private and signing out on shared devices.',
  },
  {
    title: 'Availability and updates',
    text: 'We may update listings, features, or these terms as the website changes. Features may occasionally be unavailable while the service is updated or maintained. The current version of these terms is published on this page.',
  },
  {
    title: 'Contact',
    text: 'For questions about these terms, account use, or an application, contact the support team.',
    link: true,
  },
];

export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-28 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-indigo-300">Nexus SDR</p>
          <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">Terms of Service</h1>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">Rules for using student accounts, internship listings, applications, certificates, and support features on this website.</p>
          <p className="mt-6 text-sm text-slate-400">Last updated: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </header>

        <nav aria-label="Terms sections" className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-semibold text-white">On this page</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {terms.map((section, index) => <a key={section.title} href={`#terms-${index}`} className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-sm text-slate-300 hover:border-indigo-500/60 hover:text-indigo-200">{section.title}</a>)}
          </div>
        </nav>

        <div className="mt-8 space-y-4">
          {terms.map((section, index) => (
            <section id={`terms-${index}`} key={section.title} className="scroll-mt-28 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-white">{section.title}</h2>
              <p className="mt-3 max-w-4xl leading-7 text-slate-300">{section.text}</p>
              {section.link && <Link to="/contact-support" className="mt-4 inline-flex rounded-xl border border-cyan-400/30 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/10">Contact Support</Link>}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
