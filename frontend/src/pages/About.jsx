import React, { useEffect } from 'react';
import { FaBullseye, FaChartLine, FaCheck, FaRocket } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../content/SiteContentProvider';

export default function About() {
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

  const stats = [
    { value: '5000+', label: 'students guided' },
    { value: '200+', label: 'partner companies' },
    { value: '95%', label: 'satisfaction rate' },
  ];

  const features = [
    {
      title: 'Career-first opportunities',
      description: 'We curate internships that match real-world skill demands and help students build practical experience early.',
      icon: FaRocket,
    },
    {
      title: 'Mentor-led guidance',
      description: 'From application support to learning resources, students get the direction they need to make confident progress.',
      icon: FaBullseye,
    },
    {
      title: 'Transparent hiring flow',
      description: 'Our platform simplifies discovery, applications, and progress tracking so candidates can focus on growth.',
      icon: FaChartLine,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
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

      <section className="reveal relative overflow-hidden border-b border-slate-800 bg-gradient-to-b from-slate-950 via-indigo-950/35 to-slate-950">
        <div className="absolute left-1/2 top-16 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-[120px]" />
        <div className="absolute right-10 top-20 h-52 w-52 rounded-full bg-purple-500/15 blur-[100px]" />

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
             

              <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                {text('about.title', 'About Our Portal')}
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                {text(
                  'about.description',
                  'This platform connects enthusiastic students with leading organizations, helping bridge the gap between academic learning and industry execution. Register today to access curated internship roles.'
                )}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-purple-500"
                >
                  Join today
                </Link>
                <Link
                  to="/services"
                  className="rounded-full border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white"
                >
                  Explore services
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-indigo-950/40 backdrop-blur-lg">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Our impact</p>
                  <h2 className="mt-2 text-2xl font-bold text-white">Growth that matters</h2>
                </div>
            
              </div>

              <div className="space-y-4">
                {stats.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-3xl font-black text-indigo-300">{item.value}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">Why choose us</p>
          <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">Built for students who want real-world momentum</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <div key={title} className="reveal rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/20 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-indigo-900/20">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-xl text-indigo-200 ring-1 ring-indigo-400/30">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 text-base leading-7 text-slate-300">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal border-t border-slate-800 bg-slate-900/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-indigo-950/50 p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">Our mission</p>
            <h3 className="mt-4 text-3xl font-bold text-white">To make opportunity more accessible and career-ready.</h3>
            <p className="mt-5 text-lg leading-8 text-slate-300">
              We help students discover internships that align with their goals, build confidence through practical exposure, and turn learning into career growth.
            </p>
          </div>

          <div className="grid gap-4">
            {[
              'Curated internship opportunities across emerging domains',
              'A student-first experience designed around clarity and trust',
              'A simple platform that reduces friction from discovery to application',
            ].map((item) => (
              <div key={item} className="reveal flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-300">
                  <FaCheck className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <p className="text-base text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
