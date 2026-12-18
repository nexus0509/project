import React, { useEffect, useState } from 'react';
import { FaArrowLeft, FaCheck, FaChevronDown, FaEdit, FaPlay } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import apiClient from '../../services/apiClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';

const renderDescription = (text, keyPrefix = 'description') => {
  const content = String(text || '');
  const formatter = /\*\*([\s\S]+?)\*\*|\*([^*\n]+?)\*|\[size=(\d{1,2})\s*px?\]([\s\S]*?)\[\/size\]/g;
  const parts = [];
  let cursor = 0;
  let match;
  let index = 0;
  while ((match = formatter.exec(content)) !== null) {
    if (match.index > cursor) parts.push(content.slice(cursor, match.index));
    const key = `${keyPrefix}-${index++}`;
    if (match[1] !== undefined) parts.push(<strong key={key} className="font-bold text-slate-100">{renderDescription(match[1], key)}</strong>);
    else if (match[2] !== undefined) parts.push(<em key={key}>{renderDescription(match[2], key)}</em>);
    else {
      const size = Math.min(48, Math.max(10, Number(match[3])));
      parts.push(<span key={key} style={{ fontSize: `${size}px`, lineHeight: 1.4 }}>{renderDescription(match[4], key)}</span>);
    }
    cursor = formatter.lastIndex;
  }
  if (cursor < content.length) parts.push(content.slice(cursor));
  for (let partIndex = 0; partIndex < parts.length; partIndex += 1) {
    if (typeof parts[partIndex] === 'string') parts[partIndex] = parts[partIndex].replace(/\[\/?size(?:=\d{1,2}\s*px?)?\]/g, '');
  }
  return parts;
};

const createCodePreview = (code) => {
  const source = String(code || '');
  const isMarkup = /^\s*(?:<!doctype|<!--|<[a-z])/i.test(source);
  const jsSource = source.replace(/<\/script/gi, '<\\/script');
  const executable = isMarkup ? source : `<script>try {\n${jsSource}\n} catch (error) { console.error(error); }<\/script>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; form-action 'none'; base-uri 'none'"><style>body{font:16px/1.5 system-ui,sans-serif;padding:16px;color:#e2e8f0;background:#0b1020}#lesson-output{min-height:20px}#console-output{white-space:pre-wrap;color:#a5f3fc;border-top:1px solid #334155;padding-top:12px;margin-top:16px}</style><script>window.addEventListener('error',function(e){var o=document.getElementById('console-output');if(o)o.textContent+='Error: '+e.message+'\\n'});window.console.log=function(){var o=document.getElementById('console-output');if(o)o.textContent+=Array.from(arguments).map(function(v){try{return typeof v==='string'?v:JSON.stringify(v)}catch{return String(v)}}).join(' ')+'\\n'};window.console.error=window.console.log;<\/script></head><body><main id="lesson-output">${isMarkup ? source : ''}</main><pre id="console-output" aria-label="Code output"></pre>${isMarkup ? '' : executable}</body></html>`;
};

export default function HtmlCourse() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSubmenuId, setActiveSubmenuId] = useState('');
  const [openMenus, setOpenMenus] = useState({});
  const [codeOutput, setCodeOutput] = useState('');
  const [codeDraft, setCodeDraft] = useState('');
  const [isCodeEditing, setIsCodeEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError(''); setCourse(null); setActiveSubmenuId(''); setOpenMenus({}); setCodeOutput('');
    apiClient.get(API_ENDPOINTS.educationCourses.course(slug))
      .then(({ data }) => {
        if (cancelled) return;
        const loadedCourse = data.course;
        setCourse(loadedCourse);
        const firstMenu = loadedCourse.menus?.[0];
        const firstSubmenu = firstMenu?.submenus?.[0];
        if (firstSubmenu) setActiveSubmenuId(firstSubmenu.id);
        if (firstMenu) setOpenMenus({ [firstMenu.id]: true });
      })
      .catch((requestError) => { if (!cancelled) setError(requestError?.response?.data?.message || 'Course could not be found.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  const allSubmenus = course?.menus?.flatMap((menu) => menu.submenus) || [];
  const activeSubmenu = allSubmenus.find((submenu) => submenu.id === activeSubmenuId) || allSubmenus[0];
  const lessonNumber = allSubmenus.findIndex((submenu) => submenu.id === activeSubmenu?.id) + 1;
  useEffect(() => {
    setCodeDraft(activeSubmenu?.code || '');
    setCodeOutput('');
    setIsCodeEditing(false);
  }, [activeSubmenu?.id, activeSubmenu?.code]);

  return (
    <main className="min-h-screen bg-[#070b18] px-4 pb-16 pt-8 text-slate-100 sm:px-6 lg:px-8">
      <aside className="mb-6 rounded-2xl border border-cyan-500/10 bg-slate-950/95 p-4 shadow-2xl shadow-cyan-950/30 backdrop-blur-sm lg:fixed lg:left-0 lg:top-0 lg:z-40 lg:mb-0 lg:h-screen lg:w-[280px] lg:rounded-none lg:border-b-0 lg:border-l-0 lg:border-t-0" aria-label={`${course?.name || 'Course'} contents`}>
        <div className="mb-5 flex items-center justify-between px-2"><h2 className="text-lg font-bold text-cyan-300 lg:text-2xl">{course?.name || 'Course'}</h2></div>
        <p className="mb-4 px-2 text-xs text-slate-400">Course contents</p>
        <nav className="max-h-[55vh] space-y-2 overflow-y-auto pr-1 lg:h-[calc(100%-90px)] lg:max-h-none" aria-label="Course lessons">
          {course?.menus?.map((menu) => <section key={menu.id}>
            <button type="button" aria-expanded={Boolean(openMenus[menu.id])} onClick={() => setOpenMenus((current) => ({ ...current, [menu.id]: !current[menu.id] }))} className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-semibold ${menu.submenus.some((item) => item.id === activeSubmenuId) ? 'bg-[#10293f] text-white' : 'text-slate-200 hover:bg-white/5'}`}>
              <span>{menu.title}</span><FaChevronDown className={`h-3 w-3 text-cyan-200 transition-transform ${openMenus[menu.id] ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {openMenus[menu.id] && <ul className="mt-1 ml-4 space-y-1 border-l border-cyan-400/20 pl-3">{menu.submenus.map((submenu) => <li key={submenu.id}><button type="button" aria-current={activeSubmenuId === submenu.id ? 'page' : undefined} onClick={() => { setActiveSubmenuId(submenu.id); setCodeOutput(''); }} className={`w-full rounded-lg px-2 py-2.5 text-left text-sm ${activeSubmenuId === submenu.id ? 'bg-[#10293f] font-semibold text-cyan-100' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>{submenu.title}</button></li>)}</ul>}
          </section>)}
        </nav>
      </aside>

      <div className="mx-auto max-w-7xl lg:ml-[280px] lg:w-[calc(100%-280px)]">
        <header className="mb-8 rounded-3xl border border-white/10 bg-gradient-to-br from-orange-500/10 via-slate-900/80 to-indigo-500/10 p-6 sm:p-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"><FaArrowLeft className="h-3 w-3" aria-hidden="true" /> Home</Link>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-orange-300">{course?.eyebrow || `${course?.name || 'Education'} course`}</p>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">{course?.pageTitle || (course ? `Learn ${course.name}` : 'Course')}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{course?.description || ''}</p>
        </header>
        <article className="min-h-[520px] rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-xl shadow-black/20 sm:p-8 lg:p-10" aria-live="polite">
          {loading ? <p className="text-slate-300">Loading course...</p> : error ? <p role="alert" className="text-red-200">{error}</p> : activeSubmenu ? <>
            <div className="text-xs font-semibold uppercase tracking-[0.15em] text-orange-300">Lesson {String(lessonNumber).padStart(2, '0')}</div>
            <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">{activeSubmenu.title}</h2>
            <p className="mt-4 max-w-3xl whitespace-pre-wrap text-base leading-7 text-slate-300">{renderDescription(activeSubmenu.description)}</p>
            {activeSubmenu.points?.length > 0 && <section className="mt-8" aria-labelledby="lesson-key-points"><h3 id="lesson-key-points" className="text-sm font-bold uppercase tracking-[0.16em] text-cyan-200">Key points</h3><ul className="mt-4 space-y-3">{activeSubmenu.points.map((point, index) => <li key={`${index}-${point}`} className="flex items-start gap-3 text-sm leading-6 text-slate-300"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-300/10 text-cyan-200" aria-hidden="true"><FaCheck className="h-2.5 w-2.5" /></span><span>{point}</span></li>)}</ul></section>}
            {activeSubmenu.code && <section className="mt-8 overflow-hidden rounded-2xl border border-orange-300/15 bg-[#0b1020]"><div className="flex items-center justify-between border-b border-white/10 px-5 py-3"><div><h3 className="text-sm font-semibold text-slate-200">Example</h3><p className="mt-1 text-xs text-slate-400">Edit temporarily · changes are not saved</p></div><div className="flex items-center gap-2"><button type="button" aria-label={isCodeEditing ? 'Disable code editing' : 'Edit code'} title={isCodeEditing ? 'Disable code editing' : 'Edit code'} aria-pressed={isCodeEditing} onClick={() => setIsCodeEditing((editing) => !editing)} className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${isCodeEditing ? 'bg-indigo-300 text-slate-950' : 'border border-white/15 text-slate-200 hover:bg-white/10'}`}><FaEdit className="h-4 w-4" aria-hidden="true" /></button><button type="button" aria-label="Run edited code" title="Run edited code" onClick={() => setCodeOutput(createCodePreview(codeDraft))} className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400 text-slate-950 transition hover:bg-cyan-300"><FaPlay className="h-3 w-3" aria-hidden="true" /></button></div></div><textarea aria-label="Edit example code temporarily" readOnly={!isCodeEditing} spellCheck="false" value={codeDraft} onChange={(event) => setCodeDraft(event.target.value)} rows={Math.min(24, Math.max(5, codeDraft.split('\n').length + 1))} className={`w-full resize-y overflow-x-auto bg-[#0b1020] p-5 font-mono text-sm leading-7 text-slate-300 outline-none ${isCodeEditing ? 'focus:ring-1 focus:ring-inset focus:ring-cyan-400/30' : 'cursor-default'}`} />{codeOutput && <div className="border-t border-white/10 p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-cyan-200">Output</p><iframe title={`${activeSubmenu.title} code output`} sandbox="allow-scripts" srcDoc={codeOutput} className="h-64 w-full rounded-xl border border-white/10 bg-[#0b1020]" /></div>}</section>}
          </> : <p className="text-slate-300">Is course mein abhi content nahi hai.</p>}
        </article>
      </div>
    </main>
  );
}
