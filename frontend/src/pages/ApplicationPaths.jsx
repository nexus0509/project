import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../content/SiteContentProvider';

const applicationPaths = [
  {
    title: 'Internships',
    icon: '🚀',
    accent: 'from-indigo-500 to-blue-600',
    badge: 'Students & freshers',
    description: 'Gain practical experience through structured internship programs, guided projects, and skill-building opportunities.',
    points: ['Compensation shown per listing', 'Work mode varies by role', 'Requirements listed up front'],
    fit: 'You are studying, recently graduated, changing direction, or ready to turn your skills into hands-on experience.',
    prepare: 'A current resume, a short introduction, and links or samples that show what you have learned.',
  },
  {
    title: 'Jobs',
    icon: '💼',
    accent: 'from-emerald-500 to-teal-600',
    badge: 'Experienced candidates',
    description: 'Explore entry-level job roles that match your skills, education, and future career goals in growing companies.',
    points: ['Explore role types when available', 'Review experience requirements', 'Compare responsibilities and terms'],
    fit: 'You have relevant skills or experience and are looking for a role with clear responsibilities and room to grow.',
    prepare: 'A role-focused resume, examples of measurable impact, and references or portfolio links when requested.',
  },
  {
    title: 'International',
    icon: '🌍',
    accent: 'from-violet-500 to-fuchsia-600',
    badge: 'Global opportunities',
    description: 'Apply for international programs, global internships, and cross-border roles that expand your experience worldwide.',
    points: ['International path coming soon', 'Eligibility varies by opportunity', 'Location and work mode are role-specific'],
    fit: 'You want to explore cross-border teams, international experience, or remote work across locations.',
    prepare: 'A clear English-language resume, your location/time-zone details, and work-authorization information if requested.',
  },
];

const applicationSteps = [
  { number: '01', title: 'Choose a direction', description: 'Compare the role, eligibility, location, duration, and expectations before you apply.' },
  { number: '02', title: 'Prepare your details', description: 'Update your resume and gather only the documents or portfolio links requested in the listing.' },
  { number: '03', title: 'Submit and follow up', description: 'Complete the application accurately, save a copy, and check your email for updates or next steps.' },
];

const applicationFaqs = [
  { question: 'What should I include in an application?', answer: 'Follow the specific opportunity listing. In general, keep your resume current, use contact details you check regularly, and include portfolio samples only when they are relevant or requested.' },
  { question: 'Are all opportunities paid or remote?', answer: 'Terms vary by role. Check each listing for compensation, work mode, location, duration, eligibility, and deadlines before applying.' },
  { question: 'Can I apply if I am new to the field?', answer: 'Yes, when a listing’s eligibility and requirements fit your background. Highlight coursework, personal projects, transferable skills, and what you are learning.' },
  { question: 'Are job and international applications open now?', answer: 'Those paths are being prepared and are marked “Coming soon” here. Internship opportunities are available through Explore Internships.' },
];

export default function ApplicationPaths() {
  const { text } = useSiteContent();
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page || !('IntersectionObserver' in window)) return undefined;

    let lastScrollY = window.scrollY;
    let scrollDirection = 'down';
    let scrollTicking = false;
    const updateDirection = () => {
      const currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollY) > 2) {
        scrollDirection = currentScrollY > lastScrollY ? 'down' : 'up';
        lastScrollY = currentScrollY;
      }
      scrollTicking = false;
    };
    const handleScroll = () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateDirection);
        scrollTicking = true;
      }
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const element = entry.target;
        if (entry.isIntersecting) {
          element.dataset.scrollDirection = scrollDirection;
          element.classList.add('is-visible');
        } else {
          element.classList.remove('is-visible');
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    page.querySelectorAll('[data-scroll-reveal]').forEach((element) => observer.observe(element));
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <main ref={pageRef} className="application-paths-page min-h-screen overflow-hidden bg-[#070b18] px-4 pb-24 pt-28 text-slate-100 sm:px-6 lg:px-8">
      <div aria-hidden="true" className="paths-ambient paths-ambient-one" />
      <div aria-hidden="true" className="paths-ambient paths-ambient-two" />
      <section className="relative mx-auto my-5 max-w-7xl">
        <header className="paths-hero relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/50 px-6 py-14 text-center shadow-2xl shadow-indigo-950/30 backdrop-blur-sm sm:px-12 sm:py-20">
          <div aria-hidden="true" className="paths-grid absolute inset-0 -z-10 opacity-30" />
          <div aria-hidden="true" className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-20 -z-10 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />
          <div data-scroll-reveal className="paths-reveal mx-auto max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-4 py-2 text-sm font-semibold text-indigo-200 shadow-lg shadow-indigo-950/20">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <span>Three ways to move forward</span>
            </div>
            <h1 className="text-balance text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {text('applicationPaths.title', 'Choose Your Application Path')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              {text('applicationPaths.description', 'Choose the opportunity that best fits your experience and career goals.')}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">Learn</span>
              <span aria-hidden="true" className="py-2 text-indigo-300">✦</span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">Build</span>
              <span aria-hidden="true" className="py-2 text-cyan-300">✦</span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">Go global</span>
            </div>
          </div>
          <div aria-hidden="true" className="paths-orbit paths-orbit-one"><span /></div>
          <div aria-hidden="true" className="paths-orbit paths-orbit-two"><span /></div>
        </header>

        <div className="mb-7 mt-14 flex flex-wrap items-end justify-between gap-4" data-scroll-reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Find your next chapter</p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">A path for every ambition</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-400">Start where you are. Choose the opportunity that gets you closer to where you want to be.</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {applicationPaths.map((item, index) => (
            <article
              key={item.title}
              data-scroll-reveal
              style={{ '--reveal-delay': `${index * 110}ms`, '--card-glow': index === 0 ? '99, 102, 241' : index === 1 ? '16, 185, 129' : '217, 70, 239' }}
              className="paths-reveal paths-card group relative flex min-h-[440px] flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-900/65 p-6 shadow-xl shadow-black/20 backdrop-blur-sm sm:p-7"
            >
              <div aria-hidden="true" className={`paths-card-icon inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-3xl shadow-xl`}>{item.icon}</div>
              <div className="mt-7 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Path 0{index + 1}</p>
                  <h3 className="mt-2 text-2xl font-bold text-white">{item.title}</h3>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-300">{item.badge}</span>
              </div>
              <p className="mt-4 leading-relaxed text-slate-300">{item.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {item.points.map((point) => (
                  <li key={point} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-indigo-200" aria-hidden="true">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                {item.title === 'Internships' ? (
                  <Link to="/internships" className={`paths-cta flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${item.accent} px-4 py-3.5 text-sm font-bold text-white shadow-lg transition hover:shadow-xl`}>
                    Explore internships <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                ) : (
                  <span className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm font-semibold text-slate-400">
                    Coming soon <span aria-hidden="true">✦</span>
                  </span>
                )}
              </div>
              <span aria-hidden="true" className="paths-card-number">0{index + 1}</span>
            </article>
          ))}
        </div>

        <section className="mt-20" aria-labelledby="path-fit-title">
          <div data-scroll-reveal className="paths-reveal mb-8 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">A closer look</p>
            <h2 id="path-fit-title" className="mt-3 text-3xl font-bold text-white sm:text-4xl">Which path fits your next move?</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Use your current experience and goals to decide where to focus. Each opening has its own criteria, so always review the individual listing.</p>
          </div>
          <div className="grid gap-x-10 gap-y-8 border-y border-white/10 py-8 md:grid-cols-3">
            {applicationPaths.map((item, index) => (
              <article key={item.title} data-scroll-reveal style={{ '--reveal-delay': `${index * 100}ms` }} className="paths-reveal">
                <p className="font-mono text-xl font-bold tracking-[0.18em] text-purple-800">0{index + 1} / {item.title}</p>
                <h3 className="mt-3 text-lg font-bold text-white">{index === 0 ? 'Build practical experience' : index === 1 ? 'Take your next career step' : 'Explore opportunities across borders'}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.fit}</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.15em] text-indigo-200">Prepare</p>
                <p className="mt-1.5 text-sm leading-6 text-slate-300">{item.prepare}</p>
                {item.title === 'Internships' && <Link to="/internships" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 transition hover:text-white">Browse current internships <span aria-hidden="true">→</span></Link>}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-20" aria-labelledby="application-journey-title">
          <div data-scroll-reveal className="paths-reveal mx-auto mb-8 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-300">From browsing to applying</p>
            <h2 id="application-journey-title" className="mt-3 text-3xl font-bold text-white sm:text-4xl">A simple application journey</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">Every organization may have a different hiring process. These steps help you get ready and stay organized.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {applicationSteps.map((step, index) => (
              <article key={step.number} data-scroll-reveal style={{ '--reveal-delay': `${index * 100}ms` }} className="paths-reveal border-t border-white/10 pt-5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold tracking-[0.2em] text-cyan-300">{step.number}</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-cyan-400/50 to-transparent" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-12 border-t border-white/10 pt-12 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="application-checklist-title">
          <article data-scroll-reveal className="paths-reveal">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Before you apply</p>
            <h2 id="application-checklist-title" className="mt-3 text-2xl font-bold text-white">A quick readiness check</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">A thoughtful, complete application is easier for a hiring team to review. Check these details before submitting.</p>
            <ul className="mt-6 space-y-3 text-sm text-slate-200">
              {['Read the role requirements and eligibility carefully.', 'Use a professional email address and working phone number.', 'Check your resume for current dates, spelling, and contact details.', 'Make sure links and uploaded files open correctly.', 'Never send payment or sensitive information unless a verified process explicitly requires it.'].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-300/10 text-xs text-cyan-200">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
          <section data-scroll-reveal className="paths-reveal" aria-labelledby="application-faq-title">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">Helpful answers</p>
            <h2 id="application-faq-title" className="mt-3 text-2xl font-bold text-white">Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-white/10">
              {applicationFaqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-100 marker:content-none">
                    {faq.question}
                    <span aria-hidden="true" className="text-lg text-cyan-300 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 pr-8 text-sm leading-6 text-slate-400">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </section>

        <footer data-scroll-reveal className="paths-reveal mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.035] px-6 py-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-semibold text-white">Your next opportunity starts with one choice.</p>
            <p className="mt-1 text-sm text-slate-400">Explore a path and take your first step today.</p>
          </div>
          <span className="rounded-full border border-cyan-300/15 bg-cyan-300/5 px-4 py-2 text-xs font-semibold text-cyan-100">Built around your goals <span aria-hidden="true">✦</span></span>
        </footer>
      </section>
    </main>
  );
}
