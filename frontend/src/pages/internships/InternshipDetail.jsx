import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInternshipOpportunity } from '../../services/internshipService';

export default function InternshipDetail() {
  const { slug } = useParams();
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getInternshipOpportunity(slug)
      .then((response) => { if (!cancelled) setInternship(response?.opportunity || null); })
      .catch(() => { if (!cancelled) setInternship(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) return <div className="min-h-screen bg-slate-950 px-6 py-28 text-center text-slate-300">Loading internship...</div>;

  if (!internship) {
    return (
      <div className="min-h-screen bg-slate-950 text-white px-6 py-24 flex items-center justify-center">
        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-10 text-center max-w-lg">
          <p className="text-lg font-semibold text-indigo-300">Internship not found</p>
          <p className="mt-3 text-slate-400">This internship role is not available right now.</p>
          <Link to="/internships" className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500">
            Back to internships
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/internships" className="inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200 mb-6">
          ← Back to internships
        </Link>

        <div className="rounded-[32px] border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 md:p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-indigo-300">{internship.category}</p>
              <h1 className="mt-4 text-4xl font-black text-white md:text-5xl">{internship.title}</h1>
              {internship.company && <p className="mt-3 text-xl text-slate-300">{internship.company}</p>}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
              <span className="text-indigo-300 font-semibold">{internship.type}</span>{internship.location ? ` • ${internship.location}` : ''}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Duration</p>
              <p className="mt-2 text-lg font-semibold text-white">{internship.duration}</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Stipend</p>
              <p className="mt-2 text-lg font-semibold text-white">{internship.stipend}</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Mode</p>
              <p className="mt-2 text-lg font-semibold text-white">{internship.type}</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Mentor</p>
              <p className="mt-2 text-lg font-semibold text-white">{internship.mentor || 'Program Mentor'}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_0.9fr]">
          <div className="space-y-8">
            <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-2xl font-bold text-white">About this internship</h2>
              <p className="mt-4 text-slate-300 leading-7">{internship.overview || internship.description}</p>
            </section>

            {(internship.responsibilities || []).length > 0 && <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-2xl font-bold text-white">Responsibilities</h2>
              <ul className="mt-4 space-y-3 text-slate-300">
                {internship.responsibilities.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>}

            {(internship.learning || []).length > 0 && <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-2xl font-bold text-white">What you will learn</h2>
              <ul className="mt-4 space-y-3 text-slate-300">
                {internship.learning.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-500/20 text-violet-300">✦</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>}

            {internship.projectFocus && <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-2xl font-bold text-white">Project focus</h2>
              <p className="mt-4 text-slate-300 leading-7">{internship.projectFocus}</p>
            </section>}
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-xl font-bold text-white">Tools you may use</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {(internship.tools || internship.tags || []).map((tool) => (
                  <span key={tool} className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-200">
                    {tool}
                  </span>
                ))}
              </div>
              <div className="mt-5 border-t border-slate-700 pt-4">
                <h4 className="text-sm font-semibold text-white">Skills</h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(internship.skills || internship.tags || []).map((skill, index) => (
                    <span key={`${skill}-${index}`} className="rounded-full border border-slate-700 bg-slate-950/70 px-2 py-1 text-[11px] text-slate-300">
                      {skill}
                    </span>
                  ))}
                  {(internship.skills || internship.tags || []).length === 0 && <p className="text-sm text-slate-400">Skills will be shared soon.</p>}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-xl font-bold text-white">Eligibility</h3>
              <p className="mt-4 text-slate-300 leading-7">{internship.eligibility || 'Students and freshers interested in this field are welcome to apply.'}</p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-xl font-bold text-white">Timeline</h3>
              <p className="mt-4 text-slate-300 leading-7">{internship.timeline || `${internship.duration} internship program`}</p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-xl font-bold text-white">Application steps</h3>
              <ol className="mt-4 space-y-3">
                {(internship.applicationSteps || ['Submit your application and resume', 'Our team will review your profile', 'Selected candidates will be contacted']).map((step, index) => (
                  <li key={`${step}-${index}`} className="flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-950/60 p-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-200">{index + 1}</span>
                    <span className="pt-1 text-sm leading-6 text-slate-300">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <Link
              to={`/internships/${internship.slug}/apply`}
              className="block w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-4 text-center text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.01]"
            >
              Apply for this internship
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
