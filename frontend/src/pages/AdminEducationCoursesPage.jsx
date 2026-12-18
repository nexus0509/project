import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteAdminEducationCourse, getAdminEducationCourses } from '../services/adminService';

export default function AdminEducationCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const navigate = useNavigate();

  const loadCourses = () => {
    setLoading(true); setError('');
    getAdminEducationCourses().then((response) => setCourses(response.courses || []))
      .catch((requestError) => setError(requestError?.response?.data?.message || 'Could not load courses.'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { loadCourses(); }, []);

  const removeCourse = async (course) => {
    if (!window.confirm(`Delete ${course.name} and all its menus and lessons?`)) return;
    setDeletingId(course.id); setError(''); setNotice('');
    try {
      const response = await deleteAdminEducationCourse(course.id);
      setNotice(response.message || 'Course deleted.');
      setCourses((items) => items.filter((item) => item.id !== course.id));
    } catch (requestError) { setError(requestError?.response?.data?.message || 'Could not delete this course.'); }
    finally { setDeletingId(''); }
  };

  return <section className="space-y-6 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <header><p className="text-sm uppercase tracking-[0.18em] text-cyan-300">Course library</p><h1 className="mt-2 text-3xl font-bold text-white">All courses</h1><p className="mt-1 text-sm text-slate-300">Courses shown in the public Courses dropdown.</p></header>
        <button type="button" onClick={() => navigate('/admin-dashboard', { state: { adminTab: 'Education Course' } })} className="rounded-xl border border-cyan-400/30 px-4 py-2.5 text-sm font-semibold text-cyan-100">← Education Course</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}{notice && <p role="status" className="rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{notice}</p>}
      {loading ? <p className="rounded-xl border border-white/10 bg-slate-900/70 p-6 text-slate-300">Loading courses...</p> : courses.length ? <section className="overflow-hidden rounded-xl border border-cyan-500/15 bg-slate-950/30">
        <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)_minmax(130px,auto)] gap-4 border-b border-white/10 bg-slate-900/80 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:grid"><span>Course</span><span>Description</span><span className="text-right">Actions</span></div>
        <ol className="divide-y divide-white/10">{courses.map((course, index) => <li key={course.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)_minmax(130px,auto)] sm:items-center sm:gap-4"><div className="min-w-0"><p className="font-semibold text-white"><span className="mr-2 text-sm text-slate-500">{index + 1}.</span>{course.name}</p><p className="mt-1 text-xs text-slate-500">/courses/{course.slug}</p></div><div className="min-w-0"><p className="text-sm text-slate-300">{course.description || 'No course description.'}</p><p className="mt-1 text-xs text-cyan-200">{course.menus.length} menus · {course.menus.reduce((total, menu) => total + menu.submenus.length, 0)} lessons</p></div><div className="flex gap-2 sm:justify-end"><button type="button" onClick={() => navigate('/admin-dashboard', { state: { adminTab: 'Education Course', editCourseId: course.id } })} className="rounded-lg border border-cyan-400/30 px-4 py-2 text-sm font-semibold text-cyan-100">Edit</button><button type="button" onClick={() => removeCourse(course)} disabled={deletingId === course.id} className="rounded-lg border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-200 disabled:opacity-50">{deletingId === course.id ? 'Deleting...' : 'Delete'}</button></div></li>)}</ol>
      </section> : <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-300">No courses have been added yet.</p>}
  </section>;
}
