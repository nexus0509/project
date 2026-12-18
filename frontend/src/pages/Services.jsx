import React, { useEffect } from 'react';
import { useSiteContent } from '../content/SiteContentProvider';

const services = [
  {
    title: 'Career Guidance',
    description: 'One-on-one internship roadmap planning, profile review, and strategic advice for your next career move.',
    icon: '🎯',
  },
  {
    title: 'Internship Matching',
    description: 'Get internship suggestions personalized to your field, skills, and preferred work model.',
    icon: '🔎',
  },
  {
    title: 'Skill Development',
    description: 'Learn the tools, frameworks, and practical workflows companies expect from strong internship candidates.',
    icon: '📘',
  },
  {
    title: 'Employer Connect',
    description: 'Discover handpicked internship openings from startups, agencies, and growing companies.',
    icon: '🤝',
  },
];

const stats = [
  { label: 'Verified internships', value: '2.5K+' },
  { label: 'Students placed', value: '18K+' },
  { label: 'Partner companies', value: '350+' },
  { label: 'Avg. response time', value: '24 hrs' },
];

const steps = [
  {
    number: '01',
    title: 'Create your profile',
    text: 'Share your interests, skills, education level, and preferred internship domain.',
  },
  {
    number: '02',
    title: 'Match with opportunities',
    text: 'Receive curated internship recommendations based on your profile and goals.',
  },
  {
    number: '03',
    title: 'Build practical skills',
    text: 'Access guided training, project ideas, and resume support to stand out.',
  },
  {
    number: '04',
    title: 'Get hired faster',
    text: 'Apply with confidence and strengthen your chances through better preparation.',
  },
];

export default function Services() {
  const { text } = useSiteContent();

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

    elements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) {
        element.classList.add('visible');
      }
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <style>{`
        .reveal {
          opacity: 0;
          transform: translateY(30px) scale(0.98);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .reveal.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      `}</style>

      <section className="reveal relative overflow-hidden border-b border-slate-800 bg-gradient-to-b from-slate-950 via-indigo-950/35 to-slate-950">
        <div className="absolute left-12 top-10 h-72 w-72 rounded-full bg-indigo-500/20 blur-[120px]" />
        <div className="absolute bottom-0 right-10 h-64 w-64 rounded-full bg-purple-500/15 blur-[100px]" />

        <div className="relative mx-auto max-w-6xl px-4 py-16 md:px-8 lg:px-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">Internship services</p>
            <h1 className="mt-6 text-4xl font-black leading-tight text-white md:text-6xl">
              {text('services.hero.title', 'Build your internship journey with confidence.')}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              {text('services.hero.description', 'From discovering the right internship to polishing your profile and preparing for interviews, we help students move from learning to real-world experience.')}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-purple-500">
                Explore internships
              </button>
              <button className="rounded-full border border-slate-700 bg-slate-900/70 px-6 py-3 font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white">
                Book guidance
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal mx-auto max-w-6xl px-4 py-14 md:px-8 lg:px-16">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <div key={item.label} className="reveal rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/25 backdrop-blur-sm">
              <div className="text-3xl font-black text-indigo-300">{item.value}</div>
              <div className="mt-2 text-sm text-slate-400">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal mx-auto max-w-6xl px-4 pb-16 md:px-8 lg:px-16">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">What we offer</p>
          <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">Everything students need to grow</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <div
              key={service.title}
              className="reveal rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/20 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-indigo-900/20"
            >
              <div className="mb-4 text-4xl">{service.icon}</div>
              <h3 className="mb-3 text-xl font-bold text-white">{service.title}</h3>
              <p className="leading-relaxed text-slate-300">{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal border-y border-slate-800 bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 lg:px-16">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">How it works</p>
            <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">A simple path to real experience</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="reveal rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
                <div className="mb-3 text-sm font-bold text-indigo-300">{step.number}</div>
                <h3 className="mb-3 text-xl font-bold text-white">{step.title}</h3>
                <p className="leading-relaxed text-slate-300">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="reveal mx-auto max-w-6xl px-4 py-16 md:px-8 lg:px-16">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-8 text-white shadow-2xl shadow-indigo-950/40 md:p-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-100">Ready to start?</p>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Find an internship that fits your future.</h2>
            </div>
            <button className="rounded-full bg-white px-6 py-3 font-semibold text-indigo-700 shadow-lg transition hover:bg-slate-100">
              Join now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
