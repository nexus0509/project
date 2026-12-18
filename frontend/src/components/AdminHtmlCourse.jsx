import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getAdminEducationCourses, saveAdminEducationCourses } from '../services/adminService';

const emptyCourse = () => ({ name: '', eyebrow: '', pageTitle: '', description: '', menus: [] });
const emptySubmenu = () => ({ title: '', description: '', points: [], code: '' });
const inputClass = 'w-full rounded-xl border border-cyan-500/20 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300';

export default function AdminHtmlCourse() {
  const navigate = useNavigate();
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState(emptyCourse);
  const [submenuDraft, setSubmenuDraft] = useState(emptySubmenu);
  const descriptionRef = useRef(null);
  const [submenuEdit, setSubmenuEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    getAdminEducationCourses().then((response) => {
      if (cancelled) return;
      const loadedCourses = response.courses || [];
      setCourses(loadedCourses);
      const editCourseId = location.state?.editCourseId;
      const editIndex = loadedCourses.findIndex((course) => course.id === editCourseId);
      if (editIndex >= 0) {
        setSelectedIndex(editIndex); setDraft(JSON.parse(JSON.stringify(loadedCourses[editIndex]))); setEditorOpen(true);
      }
    })
      .catch((requestError) => { if (!cancelled) setError(requestError?.response?.data?.message || 'Could not load courses.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const startCourse = (index) => {
    setEditorOpen(true);
    setSelectedIndex(index);
    setDraft(index < 0 ? emptyCourse() : JSON.parse(JSON.stringify(courses[index])));
    setSubmenuDraft(emptySubmenu()); setSubmenuEdit(null); setError(''); setNotice('');
  };
  const updateMenu = (menuIndex, value) => setDraft((current) => ({ ...current, menus: current.menus.map((menu, index) => index === menuIndex ? { ...menu, title: value } : menu) }));
  const addMenu = () => setDraft((current) => ({ ...current, menus: [...current.menus, { title: `Menu ${current.menus.length + 1}`, submenus: [] }] }));
  const formatDescription = (before, after) => {
    const input = descriptionRef.current;
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const value = submenuDraft.description;
    const selected = value.slice(start, end) || 'text';
    const replacement = `${before}${selected}${after}`;
    const updated = `${value.slice(0, start)}${replacement}${value.slice(end)}`;
    setSubmenuDraft((current) => ({ ...current, description: updated }));
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };
  const storeSubmenu = async () => {
    const item = { ...submenuDraft, title: submenuDraft.title.trim(), points: submenuDraft.points.filter((point) => point.trim()) };
    if (!item.title || !submenuEdit) return;
    const { menuIndex, submenuIndex } = submenuEdit;
    const updatedCourse = {
      ...draft,
      menus: draft.menus.map((menu, index) => index !== menuIndex ? menu : ({
        ...menu,
        submenus: submenuIndex === null
          ? [...menu.submenus, item]
          : menu.submenus.map((sub, subIndex) => subIndex === submenuIndex ? item : sub),
      })),
    };
    if (!updatedCourse.name.trim()) { setError('Course name is required before saving a submenu.'); return; }
    const nextCourses = courses.slice();
    if (selectedIndex < 0) nextCourses.push(updatedCourse);
    else nextCourses[selectedIndex] = updatedCourse;
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await saveAdminEducationCourses(nextCourses);
      const savedCourses = response.courses || [];
      const slug = updatedCourse.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const savedIndex = savedCourses.findIndex((course) => course.slug === slug);
      setCourses(savedCourses);
      if (savedIndex >= 0) {
        setSelectedIndex(savedIndex);
        setDraft(JSON.parse(JSON.stringify(savedCourses[savedIndex])));
      }
      setSubmenuDraft(emptySubmenu()); setSubmenuEdit(null);
      setNotice('Submenu saved to the database. The course page will show the updated content.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Could not save the submenu.');
    } finally { setSaving(false); }
  };
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    const next = courses.slice();
    if (selectedIndex < 0) next.push(draft); else next[selectedIndex] = draft;
    try {
      const response = await saveAdminEducationCourses(next);
      setCourses(response.courses || []); setSelectedIndex(-1); setDraft(emptyCourse()); setEditorOpen(false);
      setNotice(response.message || 'Education courses saved.');
    } catch (requestError) { setError(requestError?.response?.data?.message || 'Could not save courses.'); }
    finally { setSaving(false); }
  };
  return <section className="space-y-6 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
    <header><p className="text-sm uppercase tracking-[0.18em] text-cyan-300">Course builder</p><h2 className="mt-2 text-2xl font-bold text-white">Education Course</h2><p className="mt-1 text-sm text-slate-300">Course add karein, phir menus aur unke andar submenus with descriptions banayein. Saved courses frontend ke Courses dropdown mein dikhenge.</p></header>
    {error && <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}{notice && <p role="status" className="rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{notice}</p>}
    {loading ? <p className="text-sm text-slate-300">Loading courses...</p> : <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => startCourse(-1)} className="rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950">+ Add course</button>
        <button type="button" onClick={() => navigate('/admin-dashboard/all-courses')} className="rounded-xl border border-cyan-400/30 px-4 py-2.5 text-sm font-semibold text-cyan-100">All courses ({courses.length})</button>
      </div>
      {editorOpen ? <form onSubmit={save} className="space-y-5 rounded-2xl border border-cyan-500/15 bg-slate-950/40 p-5">
        <h3 className="text-lg font-semibold">{selectedIndex < 0 ? 'New course' : `Edit ${draft.name || 'course'}`}</h3>
        <input className={inputClass} required maxLength={100} aria-label="Course name" placeholder="Course name, e.g. HTML" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
        <input className={inputClass} maxLength={100} aria-label="Course header label" placeholder="Small label above title, e.g. HTML COURSE" value={draft.eyebrow || ''} onChange={(event) => setDraft((current) => ({ ...current, eyebrow: event.target.value }))} />
        <input className={inputClass} maxLength={160} aria-label="Course page heading" placeholder="Page heading, e.g. Learn HTML" value={draft.pageTitle || ''} onChange={(event) => setDraft((current) => ({ ...current, pageTitle: event.target.value }))} />
        <textarea className={inputClass} maxLength={1000} rows={2} aria-label="Course description" placeholder="Course description" value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} />
        <div className="space-y-4">{draft.menus.map((menu, menuIndex) => <section key={`menu-${menuIndex}`} className="space-y-3 rounded-xl border border-white/10 p-4"><div className="flex gap-2"><input className={inputClass} aria-label="Menu name" maxLength={120} value={menu.title} onChange={(event) => updateMenu(menuIndex, event.target.value)} /><button type="button" onClick={() => setDraft((current) => ({ ...current, menus: current.menus.filter((_, index) => index !== menuIndex) }))} className="shrink-0 rounded-lg border border-red-400/25 px-3 text-sm text-red-200">Remove menu</button></div>
          {menu.submenus.map((submenu, submenuIndex) => <div key={`submenu-${submenuIndex}`} className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2"><div><p className="text-sm font-medium">{submenu.title}</p><p className="text-xs text-slate-400">{submenu.description.slice(0, 90) || 'No description'}</p></div><div className="flex gap-3"><button type="button" onClick={() => { setSubmenuDraft({ ...submenu, points: [...submenu.points] }); setSubmenuEdit({ menuIndex, submenuIndex }); }} className="text-sm text-cyan-200">Edit</button><button type="button" onClick={() => setDraft((current) => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, submenus: item.submenus.filter((_, i) => i !== submenuIndex) } : item) }))} className="text-sm text-red-200">Remove</button></div></div>)}
          <button type="button" onClick={() => { setSubmenuDraft(emptySubmenu()); setSubmenuEdit({ menuIndex, submenuIndex: null }); }} className="rounded-lg border border-cyan-400/25 px-3 py-2 text-sm text-cyan-100">+ Add submenu</button>
        </section>)}</div>
        <button type="button" onClick={addMenu} className="rounded-lg border border-cyan-400/25 px-4 py-2 text-sm text-cyan-100">+ Add dropdown menu</button>
        {submenuEdit && <div className="space-y-3 rounded-xl border border-cyan-500/20 bg-slate-900/80 p-4"><h4 className="font-semibold">{submenuEdit.submenuIndex === null ? 'New submenu' : 'Edit submenu'}</h4><input className={inputClass} required maxLength={120} aria-label="Submenu name" placeholder="Submenu name" value={submenuDraft.title} onChange={(event) => setSubmenuDraft((current) => ({ ...current, title: event.target.value }))} /><div className="space-y-2"><label htmlFor="submenu-description" className="text-sm font-medium text-slate-200">Description</label><div className="flex flex-wrap items-center gap-2 rounded-t-xl border border-cyan-500/20 bg-slate-900 px-3 py-2"><span className="mr-1 text-xs text-slate-400">Format:</span><button type="button" onClick={() => formatDescription('**', '**')} className="rounded border border-white/15 px-2.5 py-1 text-sm font-bold hover:bg-white/10" aria-label="Bold">B</button><button type="button" onClick={() => formatDescription('*', '*')} className="rounded border border-white/15 px-2.5 py-1 text-sm italic hover:bg-white/10" aria-label="Italic">I</button><span className="ml-2 text-xs text-slate-400">Text size</span>{[14, 18, 24, 30].map((size) => <button key={size} type="button" onClick={() => formatDescription(`[size=${size}px]`, '[/size]')} className="rounded border border-white/15 px-2 py-1 text-xs hover:bg-white/10" aria-label={`Set text size ${size}px`}>{size}</button>)}</div><textarea id="submenu-description" ref={descriptionRef} className={`${inputClass} rounded-t-none`} maxLength={5000} rows={5} aria-label="Submenu description" placeholder="Description. Select text and use formatting buttons above." value={submenuDraft.description} onChange={(event) => setSubmenuDraft((current) => ({ ...current, description: event.target.value }))} /><p className="text-xs text-slate-500">Select text, then apply bold, italic, or a text size. Formatting is saved with the description.</p></div><textarea className={inputClass} rows={3} aria-label="Key points" placeholder="Key points, one per line" value={submenuDraft.points.join('\n')} onChange={(event) => setSubmenuDraft((current) => ({ ...current, points: event.target.value.split('\n') }))} /><textarea className={inputClass} maxLength={12000} rows={4} aria-label="Example code" placeholder="Example code (optional)" value={submenuDraft.code} onChange={(event) => setSubmenuDraft((current) => ({ ...current, code: event.target.value }))} /><div className="flex gap-2"><button type="button" onClick={storeSubmenu} disabled={!submenuDraft.title.trim() || saving} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50">{saving ? 'Saving...' : 'Save submenu'}</button><button type="button" onClick={() => setSubmenuEdit(null)} disabled={saving} className="rounded-lg border border-white/15 px-4 py-2 text-sm">Cancel</button></div></div>}
        <div className="flex flex-wrap gap-3"><button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-60">{saving ? 'Saving...' : 'Save course'}</button><button type="button" onClick={() => { setEditorOpen(false); setSelectedIndex(-1); setDraft(emptyCourse()); }} className="rounded-xl border border-white/15 px-5 py-2.5 text-sm">Cancel</button></div>
      </form> : null}
      <button type="button" disabled={saving} onClick={async () => { setSaving(true); setError(''); try { const response = await saveAdminEducationCourses(courses); setCourses(response.courses || []); setNotice(response.message); } catch (requestError) { setError(requestError?.response?.data?.message || 'Could not save courses.'); } finally { setSaving(false); } }} className="rounded-xl border border-cyan-400/30 px-5 py-2.5 text-sm font-semibold text-cyan-100 disabled:opacity-50">Save course list</button>
    </>}
  </section>;
}
