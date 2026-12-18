import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const policySections = [
  {
    id: 'overview',
    title: 'Overview',
    text: 'This Privacy Policy describes how Nexus SDR handles information when you browse internship listings, create an account, apply for an internship, use student services, or contact the admin team.',
  },
  {
    id: 'information-collected',
    title: 'Information We Collect',
    text: 'Account information includes your name, email address, and password credential (stored as a password hash). An internship application may include your Aadhaar number, phone number, address, college, selected internship and duration, message, and uploaded resume. We also store messages sent through student-admin chat.',
  },
  {
    id: 'use-of-information',
    title: 'How We Use Information',
    text: 'We use this information to operate accounts, display and manage internship applications, communicate about applications, provide admin support, issue or verify certificates, and protect the platform and its users.',
  },
  {
    id: 'sharing',
    title: 'Information Sharing',
    text: 'Nexus SDR does not sell personal information. Authorized administrators can access account and application information to manage the platform. Service providers may process information needed to host the website, store data, or send account and application emails. Information may also be disclosed when required by law or to protect users and the platform.',
  },
  {
    id: 'security',
    title: 'Data Security',
    text: 'Passwords are stored as hashes. Aadhaar values and uploaded resumes are encrypted before storage. Access to student and admin features requires an authenticated session. See the Security page for account-safety guidance.',
  },
  {
    id: 'cookies',
    title: 'Cookies and Tracking',
    text: 'The site uses HTTP-only session cookies to keep you signed in and protect authenticated requests. These cookies are necessary for account, application, and admin features. The site also stores limited session state in your browser tab.',
  },
  {
    id: 'retention',
    title: 'Retention',
    text: 'Student-admin chat messages are automatically removed after 24 hours. Account and internship application records are retained while needed to provide the service, administer applications, and meet applicable obligations. You can contact support to request access, correction, or deletion; some records may need to be retained where required by law.',
  },
  {
    id: 'rights',
    title: 'Your Rights',
    text: 'You may ask us to access, correct, or delete your account information. Contact support and include the email address registered to your account. We may need to verify your identity before processing a request.',
  },
  {
    id: 'contact',
    title: 'Contact Us',
    text: 'For privacy questions or data requests, contact the support team. Do not include your password or full Aadhaar number in an email.',
  },
];

export default function PrivacyPolicy() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );

    const elements = document.querySelectorAll('.reveal');
    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <style>{`
        .reveal {
          opacity: 0;
          transform: translateY(28px) scale(0.98);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .reveal.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <header className="reveal mb-10 rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 to-indigo-950/60 p-8 shadow-2xl shadow-indigo-950/30">
          <div className="flex items-center gap-3 text-indigo-300 mb-4">
            <span className="text-3xl">🔒</span>
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">PRIVACY POLICY</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Privacy Policy</h1>
          <p className="mt-4 max-w-3xl text-slate-300 leading-relaxed">
            This policy explains how Nexus SDR handles information when you browse internships, manage an account, submit an application, and contact support.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3 text-sm text-slate-300">
            <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-4">
              <div className="text-slate-400">Last Updated</div>
              <div className="mt-1 font-semibold text-white">December 2026</div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-4">
              <div className="text-slate-400">Applies To</div>
              <div className="mt-1 font-semibold text-white">Website & Services</div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-4">
              <div className="text-slate-400">Contact</div>
              <div className="mt-1 font-semibold text-white"><a href="mailto:shubham@gmail.com" className="hover:text-indigo-300">shubham@gmail.com</a></div>
            </div>
          </div>
        </header>

        <nav className="reveal mb-12 rounded-3xl border border-slate-700 bg-slate-900/60 p-6">
          <h3 className="mb-4 text-lg font-semibold text-white">CONTENTS</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {policySections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-2 text-sm text-slate-300 transition hover:border-indigo-500 hover:text-indigo-300"
              >
                {section.title}
              </a>
            ))}
          </div>
        </nav>

        <main className="space-y-10">
          {policySections.map((section, index) => (
            <section
              id={section.id}
              key={section.id}
              className="reveal rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="text-2xl font-bold text-white">{section.title}</h2>
              </div>

              <p className="text-slate-300 leading-relaxed">{section.text}</p>
              {section.id === 'contact' && <Link to="/contact-support" className="mt-4 inline-flex rounded-xl border border-indigo-400/30 px-4 py-2 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/10">Contact Support</Link>}
            </section>
          ))}
        </main>

        <footer className="reveal mt-12 rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 to-indigo-950/60 p-6 text-center">
          <h3 className="text-3xl font-bold text-white">Nexus SDR</h3>
          <p className="mt-3 text-lg text-indigo-200">Your data matters.</p>
          <p className="mt-6 text-slate-400">
            We are committed to protecting your information and using it responsibly for a safer and more transparent internship platform experience.
          </p>
        </footer>
      </div>
    </div>
  );
}
