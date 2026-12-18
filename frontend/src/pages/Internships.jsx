import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInternshipOpportunities } from '../services/internshipService';
import { resolveApiAssetUrl } from '../services/apiClient';
import { useSiteContent } from '../content/SiteContentProvider';

function InternshipLogo({ internship }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${internship.accent} text-xl shadow-lg`}>
      {internship.logoUrl && !imageFailed ? (
        <img
          src={resolveApiAssetUrl(internship.logoUrl)}
          alt={`${internship.category} logo`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full bg-white object-contain p-1"
          onError={() => setImageFailed(true)}
        />
      ) : (internship.company || internship.category || 'I').slice(0, 1).toUpperCase()}
    </div>
  );
}

function FittingInternshipTags({ tags = [] }) {
  const containerRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(tags.length);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const measureTags = () => {
      const tagElements = Array.from(container.children);
      const containerWidth = container.clientWidth;
      const maxHeight = container.clientHeight;
      let usedHeight = 0;
      let rowWidth = 0;
      let rows = 1;
      let count = 0;

      for (const tag of tagElements) {
        const tagWidth = tag.offsetWidth;
        const tagHeight = tag.offsetHeight;
        if (tagWidth > containerWidth) break;
        if (rowWidth > 0 && rowWidth + tagWidth > containerWidth) {
          rows += 1;
          usedHeight += tagHeight + 8;
          rowWidth = 0;
        }
        if (rows > 2 || usedHeight + tagHeight > maxHeight) break;
        rowWidth += tagWidth + 8;
        count += 1;
      }

      setVisibleCount(count);
    };

    measureTags();
    const observer = new ResizeObserver(measureTags);
    observer.observe(container);
    return () => observer.disconnect();
  }, [tags]);

  return (
    <div ref={containerRef} className="relative mt-4 flex h-12 shrink-0 flex-wrap content-start gap-2 overflow-hidden" aria-label="Internship skills">
      {tags.map((tag, index) => (
        <span
          key={`${tag}-${index}`}
          className={`rounded-full border border-slate-700 bg-slate-950/70 px-2 py-1 text-[11px] text-slate-300 ${index >= visibleCount ? 'invisible absolute' : ''}`}
          aria-hidden={index >= visibleCount}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export default function Internships() {
  const { text } = useSiteContent();
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [opportunities, setOpportunities] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getInternshipOpportunities()
      .then((response) => { if (!cancelled) setOpportunities(response?.opportunities || []); })
      .catch(() => { if (!cancelled) setCatalogError('New internship opportunities could not be loaded right now.'); })
      .finally(() => { if (!cancelled) setLoadingCatalog(false); });
    return () => { cancelled = true; };
  }, []);

  const allInternships = opportunities;
  const filters = useMemo(() => ['All', ...new Set(allInternships.map((item) => item.category).filter(Boolean))], [allInternships]);

  const visibleInternships = useMemo(() => {
    return allInternships.filter((item) => {
      const matchesFilter = selectedFilter === 'All' || item.category === selectedFilter;
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.category || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.tags || []).some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [allInternships, selectedFilter, search]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-16">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 shadow-[0_20px_80px_rgba(99,102,241,0.25)] md:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">Explore internships</p>
              <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">
                {text('internships.title', 'Find your next internship opportunity.')}
              </h1>
              <p className="mt-4 text-lg text-slate-300">
                {text('internships.description', 'Discover high-growth internship programs designed for students ready to learn, build, and launch their careers.')}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 backdrop-blur-sm">
              <span className="text-indigo-300">{visibleInternships.length}</span> active opportunities
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="flex-1 rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={text('internships.searchPlaceholder', 'Search by title, company, or skill...')}
                className="w-full bg-transparent text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <button className="rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.01]">
              {text('internships.searchButton', 'Search internships')}
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="flex flex-wrap gap-3">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                selectedFilter === filter
                  ? 'border-indigo-400 bg-indigo-500/15 text-indigo-200 shadow-lg shadow-indigo-500/20'
                  : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleInternships.map((internship) => (
          <article
            key={internship.id}
            className="group flex h-[350px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-[0_18px_45px_rgba(79,70,229,0.18)]"
          >
            <InternshipLogo internship={internship} />

            <div className="mt-4">
              <p className="text-xs font-medium text-indigo-300">{internship.category}</p>
              <h3 className="mt-1 line-clamp-2 min-h-[3.5rem] text-xl font-bold leading-snug text-white">{internship.title}</h3>
            </div>

            <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-300">{internship.description}</p>

            <FittingInternshipTags tags={internship.tags || []} />

            <Link
              to={`/internships/${internship.slug}`}
              className="mt-3 block w-full shrink-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.01]"
            >
              Apply now
            </Link>
          </article>
        ))}
      </section>

      {loadingCatalog ? <p className="mx-auto mt-10 max-w-7xl px-4 text-center text-slate-300 sm:px-6 lg:px-8">Loading internships...</p> : visibleInternships.length === 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-10 text-center text-slate-300">
            No internships match your current search. Try a different keyword or filter.
          </div>
        </div>
      )}
      {catalogError && <p role="status" className="mx-auto mt-6 max-w-7xl px-4 text-sm text-amber-300 sm:px-6 lg:px-8">{catalogError}</p>}

    </div>
  );
}
