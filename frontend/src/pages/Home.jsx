
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../content/SiteContentProvider';
import { getInternshipDomains } from '../services/internshipService';

export default function App() {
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
  // State for search query and category filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookmarked, setBookmarked] = useState({});
  const [activeTab, setActiveTab] = useState('all');
  const [domains, setDomains] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getInternshipDomains()
      .then((response) => { if (!cancelled) setDomains(response?.domains || []); })
      .catch((error) => console.error('Failed to load internship domains:', error));
    return () => { cancelled = true; };
  }, []);

  const categories = [
    { name: 'All', count: domains.reduce((total, domain) => total + (domain.opportunityCount || 0), 0), icon: '✦' },
    ...domains.map((domain) => ({ name: domain.name, count: domain.opportunityCount || 0, icon: domain.icon || '✦' })),
  ];

  // Dummy internships data
  const internships = [
    {
      id: 1,
      title: 'Frontend Developer Intern',
      company: 'TechCorp Solutions',
      logo: '🚀',
      location: 'Remote / Bangalore',
      stipend: '₹25,000 - ₹35,000 /mo',
      duration: '6 Months',
      type: 'Remote',
      category: 'Software Dev',
      tags: ['React', 'Tailwind', 'TypeScript'],
      applicants: 142,
      posted: '2 hours ago',
      featured: true
    },
    {
      id: 2,
      title: 'AI / Machine Learning Intern',
      company: 'DataPulse Labs',
      logo: '⚡',
      location: 'Hyderabad, India',
      stipend: '₹40,000 /mo',
      duration: '3 Months',
      type: 'Hybrid',
      category: 'Data Science',
      tags: ['Python', 'PyTorch', 'Pandas'],
      applicants: 280,
      posted: '1 day ago',
      featured: true
    },
    {
      id: 3,
      title: 'Product Design (UI/UX) Intern',
      company: 'PixelCraft Studios',
      logo: '🎨',
      location: 'Remote',
      stipend: '₹20,000 - ₹30,000 /mo',
      duration: '6 Months',
      type: 'Remote',
      category: 'UI/UX Design',
      tags: ['Figma', 'Wireframing', 'User Research'],
      applicants: 95,
      posted: '3 hours ago',
      featured: false
    },
    {
      id: 4,
      title: 'Growth Marketing Intern',
      company: 'Growthify Brand',
      logo: '📈',
      location: 'Mumbai, India',
      stipend: '₹18,000 /mo',
      duration: '4 Months',
      type: 'In-office',
      category: 'Marketing',
      tags: ['SEO', 'Google Ads', 'Analytics'],
      applicants: 110,
      posted: '5 hours ago',
      featured: false
    },
    {
      id: 5,
      title: 'Full Stack Engineer Intern',
      company: 'CloudScale Systems',
      logo: '☁️',
      location: 'Pune, India',
      stipend: '₹30,000 - ₹45,000 /mo',
      duration: '6 Months',
      type: 'Hybrid',
      category: 'Software Dev',
      tags: ['Node.js', 'React', 'MongoDB'],
      applicants: 310,
      posted: '1 day ago',
      featured: true
    },
    {
      id: 6,
      title: 'Fintech Financial Analyst Intern',
      company: 'VentureEdge Capital',
      logo: '💎',
      location: 'Gurugram, India',
      stipend: '₹35,000 /mo',
      duration: '3 Months',
      type: 'In-office',
      category: 'Finance & Legal',
      tags: ['Excel', 'Financial Modeling', 'Valuation'],
      applicants: 78,
      posted: '2 days ago',
      featured: false
    }
  ];

  // Toggle bookmark function
  const toggleBookmark = (id) => {
    setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter internships based on search query and category
  const filteredInternships = internships.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesTab =
      activeTab === 'all' ? true :
        activeTab === 'remote' ? item.type === 'Remote' :
          activeTab === 'featured' ? item.featured : true;

    return matchesSearch && matchesCategory && matchesTab;
  });

  const processSteps = [
    {
      number: '01',
      title: 'Create your profile',
      text: 'Share your education, skills, preferences, and internship goals so we can match you with the strongest opportunities.',
    },
    {
      number: '02',
      title: 'Get curated jobs',
      text: 'Discover roles tailored to your domain, work mode, and desired growth trajectory with smart suggestions.',
    },
    {
      number: '03',
      title: 'Prepare and apply',
      text: 'Access interview prep, resume optimization, and actionable guidance before hitting apply.',
    },
    {
      number: '04',
      title: 'Launch your career',
      text: 'Land meaningful internships, build practical experience, and unlock future placements and PPOs.',
    },
  ];

  const learningTracks = [
    { title: 'Frontend & Web', icon: '⚛️', desc: 'React, JavaScript, UI systems, and modern product workflows.' },
    { title: 'Data & AI', icon: '🤖', desc: 'Python, ML pipelines, problem solving, and analytics fundamentals.' },
    { title: 'Product & Design', icon: '🎨', desc: 'UX thinking, prototyping, design strategy, and customer insight.' },
    { title: 'Marketing & Growth', icon: '📈', desc: 'Brand storytelling, digital campaigns, funnel optimization, and strategy.' },
  ];

  const trustedCompanies = [
    'Google', 'Microsoft', 'Amazon', 'Flipkart', 'Zomato', 'Paytm', 'NVIDIA', 'Infosys', 'Atlassian', 'Adobe', 'CRED', 'Udaan'
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <style>{`
        @keyframes floaty {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }

        @keyframes glowPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.08); }
        }

        .reveal {
          opacity: 0;
          transform: translateY(28px) scale(0.98);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .reveal.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .floating {
          animation: floaty 7s ease-in-out infinite;
        }

        .glow-orb {
          animation: glowPulse 8s ease-in-out infinite;
        }

        .card-hover {
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .card-hover:hover {
          transform: translateY(-8px);
          box-shadow: 0 18px 35px rgba(79, 70, 229, 0.18);
          border-color: rgba(129, 140, 248, 0.8);
        }
      `}</style>

      {/* Hero Section */}
      <section
        className="reveal relative overflow-hidden pb-28 px-4 pt-28 sm:px-6 md:pt-32 lg:px-8 border-b border-slate-800/60"
        style={{
          backgroundImage: "linear-gradient(135deg, rgba(15, 23, 42, 0.88), rgba(17, 24, 39, 0.68)), url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=80')",
          backgroundSize: 'cover',
          backgroundPosition: 'center 18%',
        }}
      >
        <div className="glow-orb absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/15 blur-[140px] rounded-full pointer-events-none" />
        <div className="glow-orb absolute top-10 right-10 w-72 h-72 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(129,140,248,0.18),transparent_25%)]" />

        <div className="max-w-7xl mx-auto text-center relative z-10">


          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6">
            {text('home.hero.titleStart', 'Launch Your Career With')} <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {text('home.hero.titleEnd', 'Dream Internships')}
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-400 mb-10 leading-relaxed">
            {text('home.hero.description', 'Connect with top-tier global companies, startups, and innovators. Gain real-world experience, earn stipends, and secure PPOs.')}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-400">
            <span className="font-medium text-slate-300">Popular:</span>
            {['React', 'UI/UX', 'Machine Learning', 'Python', 'Finance', 'Remote'].map((tag) => (
              <button
                key={tag}
                onClick={() => setSearchQuery(tag)}
                className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:text-indigo-300 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="reveal border-b border-slate-800/60 bg-slate-900/40 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1 bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">10,000+</div>
              <div className="text-sm text-slate-400 font-medium">Active Internships</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">2,500+</div>
              <div className="text-sm text-slate-400 font-medium">Partner Companies</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1 bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">92%</div>
              <div className="text-sm text-slate-400 font-medium">PPO Conversion Rate</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1 bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">₹45LPA</div>
              <div className="text-sm text-slate-400 font-medium">Top Package Offered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-indigo-400 font-semibold text-sm uppercase tracking-wider">Explore Domains</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">Top Internship Categories</h2>
          </div>
          <p className="text-slate-400 max-w-md">
            Choose from handpicked roles across emerging technical, creative, and business sectors tailored for students and freshers.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          {categories.map((cat, index) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={index}
                onClick={() => setSelectedCategory(cat.name)}
                className={`card-hover p-5 rounded-2xl text-left transition-all duration-300 flex flex-col justify-between border group ${isSelected
                    ? 'bg-gradient-to-br from-indigo-600 to-purple-600 border-indigo-400 shadow-lg shadow-indigo-600/30 text-white scale-105'
                    : 'bg-slate-900/80 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900 text-slate-300'
                  }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-colors ${isSelected ? 'bg-white/20 text-white' : 'bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20'
                  }`}>
                  {cat.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-base mb-1">{cat.name}</h3>
                  <p className={`text-xs ${isSelected ? 'text-indigo-100' : 'text-slate-500'}`}>{cat.count} listings</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="reveal py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20 md:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">Why students trust us</span>
              <h3 className="mt-3 text-3xl font-bold text-white">A smarter way to discover internships that match your goals.</h3>
            </div>
            <p className="max-w-xl text-base leading-7 text-slate-300">
              We help students discover practical internship experiences, improve career readiness, and connect with companies that truly value fresh talent. Every opportunity is curated to support growth, learning, and long-term success.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: 'Curated opportunities',
                text: 'Explore internships selected for relevance, quality, and future career potential.'
              },
              {
                title: 'Career-focused support',
                text: 'Get guidance on applications, interviews, and resume positioning to stand out.'
              },
              {
                title: 'Growth-oriented network',
                text: 'Connect with employers, mentors, and peers in a thriving internship ecosystem.'
              }
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
                <h4 className="mb-2 text-lg font-semibold text-white">{item.title}</h4>
                <p className="text-sm leading-6 text-slate-300">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-indigo-400 font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1 mb-4">Built for Ambitious Students & Top Employers</h2>
          <p className="text-slate-400">Whether you are starting your professional journey or scaling your team with brilliant young minds, Nexus SDR delivers exceptional results.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* For Students */}
          <div className="card-hover bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-3xl p-8 sm:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[100px] pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">For Students & Freshers</h3>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Get direct access to vetted, paid internships at high-growth startups and Fortune 500 companies. Boost your resume and get hired faster.
            </p>
            <ul className="space-y-4 mb-8">
              {[
                '100% Verified companies & secure stipends',
                'One-click apply with smart profile matching',
                'Direct mentorship from industry leaders',
                'Pre-Placement Offer (PPO) conversion opportunities'
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 text-slate-300">
                  <svg className="w-5 h-5 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors shadow-lg shadow-indigo-600/30 inline-flex items-center gap-2">
              <span>Find Your Internship</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          {/* For Employers */}
          <div className="card-hover bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 border border-purple-500/20 rounded-3xl p-8 sm:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 blur-[100px] pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-6">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">For Employers & Startups</h3>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Hire pre-screened, top-tier talent from elite universities. Streamline your campus recruitment and build your future talent pipeline.
            </p>
            <ul className="space-y-4 mb-8">
              {[
                'AI-powered candidate screening and skill tests',
                'Post internships and manage applicants seamlessly',
                'Zero hassle compliance and stipend management',
                'Access to over 500,000 active student profiles'
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 text-slate-300">
                  <svg className="w-5 h-5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-colors shadow-lg shadow-purple-600/30 inline-flex items-center gap-2">
              <span>Post an Internship</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="reveal py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-slate-950">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-indigo-400 font-semibold text-sm uppercase tracking-wider">Success Stories</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1 mb-4">Loved By Students & Hiring Managers</h2>
          <p className="text-slate-400">See how Nexus SDR helped thousands of students kickstart successful careers in top global companies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              quote: "Through Nexus SDR, I secured a frontend internship at TechCorp which converted into a full-time offer before my graduation. The platform is seamless!",
              author: "Ananya Sharma",
              role: "Software Engineer at TechCorp",
              image: "👩‍💻",
              rating: 5
            },
            {
              quote: "As a startup founder, finding passionate interns used to take weeks. With Nexus SDR, we hired 3 top-tier data science interns within 48 hours.",
              author: "Rohan Verma",
              role: "CTO at DataPulse Labs",
              image: "👨‍💼",
              rating: 5
            },
            {
              quote: "The profile matching algorithm is spot on. I received interview calls within 2 days of setting up my resume and completed 2 amazing summer gigs.",
              author: "Kabir Mehta",
              role: "UI/UX Designer & Intern",
              image: "🎨",
              rating: 5
            }
          ].map((item, idx) => (
            <div key={idx} className="card-hover bg-slate-900/80 border border-slate-800 rounded-2xl p-8 flex flex-col justify-between relative shadow-lg">
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-6">
                  {[...Array(item.rating)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 fill-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-slate-300 italic mb-8 leading-relaxed">"{item.quote}"</p>
              </div>
              <div className="flex items-center gap-4 pt-4 border-t border-slate-800">
                <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl">
                  {item.image}
                </div>
                <div>
                  <h4 className="font-semibold text-white">{item.author}</h4>
                  <p className="text-xs text-indigo-400">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div
          className="relative overflow-hidden rounded-[32px] border border-white/10 p-8 sm:p-12 lg:p-16 shadow-2xl shadow-indigo-950/40"
          style={{
            backgroundImage: "linear-gradient(135deg, rgba(15, 23, 42, 0.78), rgba(30, 41, 59, 0.52)), url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.35),transparent_35%)]" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/40 to-indigo-950/35" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="max-w-3xl text-center lg:text-left">
              <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">
                Grow with us
              </span>
              <h2 className="mt-6 text-3xl font-extrabold text-white sm:text-5xl">
                Ready to Accelerate Your Career Journey?
              </h2>
              <p className="mt-5 text-lg text-slate-200/90">
                Join over 500,000+ students and top recruiters on the fastest-growing internship platform.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 lg:justify-start">
                <button className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-950 font-bold hover:bg-slate-100 transition-all shadow-xl flex items-center justify-center gap-2">
                  <span>Get Started For Free</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
                <button className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-white/10 text-white font-bold transition-all flex items-center justify-center gap-2 backdrop-blur-md">
                  <span>Post Internship</span>
                </button>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl shadow-2xl shadow-indigo-950/30">
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-300">Career boost</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-300">Live</span>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Active profiles', value: '24k+' },
                    { label: 'Interview calls', value: '1.8k' },
                    { label: 'Success rate', value: '92%' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <span className="text-sm text-slate-300">{item.label}</span>
                      <span className="text-lg font-bold text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-indigo-400 font-semibold text-sm uppercase tracking-wider">How It Works</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1 mb-4">A Clear Path From Learning To Opportunity</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {processSteps.map((step) => (
            <div key={step.number} className="relative rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-sm font-bold text-indigo-200 ring-1 ring-indigo-400/30">
                {step.number}
              </div>
              <h3 className="mb-3 text-xl font-bold text-white">{step.title}</h3>
              <p className="text-base leading-7 text-slate-300">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal border-y border-slate-800 bg-slate-900/40 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 text-center">
            <span className="text-indigo-400 font-semibold text-sm uppercase tracking-wider">Career Tracks</span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Learning Paths Built for Real Growth</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {learningTracks.map((track) => (
              <div key={track.title} className="group rounded-3xl border border-slate-800 bg-slate-950/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-lg hover:shadow-indigo-900/20">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15 text-2xl ring-1 ring-indigo-400/25">
                  {track.icon}
                </div>
                <h3 className="mb-3 text-xl font-bold text-white">{track.title}</h3>
                <p className="text-slate-300 leading-7">{track.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="reveal py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-[32px] border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/40 p-8 sm:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <span className="text-indigo-400 font-semibold text-sm uppercase tracking-wider">Why Students Stay</span>
              <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">A platform designed for ambition, clarity, and real results.</h2>
              <p className="mt-5 text-lg leading-8 text-slate-300">
                From first internship to career-ready confidence, Nexus SDR helps students discover the right opportunities, improve their profile, and grow through every step of the journey.
              </p>
            </div>

            <div className="grid gap-4">
              {[
                'Personalized recommendations based on skill and interest',
                'Regular internship alerts with verified company listings',
                'Career support through application guidance and resume feedback',
                'A growing network of internship-ready students and employers',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-300">✓</div>
                  <span className="text-slate-200">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
