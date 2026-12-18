import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAdminUserDetails } from '../services/adminService';

export default function AdminStudentDetails() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAdminUserDetails(studentId)
      .then((data) => { if (!cancelled) setStudent(data.student); })
      .catch((requestError) => { if (!cancelled) setError(requestError?.response?.data?.message || 'Could not load student details.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [studentId]);

  const profileRows = student ? [
    ['Student name', student.name],
    ['Student ID (Aadhaar)', student.adharCard],
    ['Registered email', student.email],
    ['Internship domain', student.internshipDomain],
    ['Registered on', student.createdAt ? new Date(student.createdAt).toLocaleString() : ''],
  ] : [];

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link to="/admin-dashboard" state={{ adminTab: 'Users' }} className="inline-flex rounded-lg border border-cyan-400/30 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/10">
          ← Back to Users
        </Link>
        {loading ? <p className="mt-8 text-slate-300">Loading student data...</p> : error ? (
          <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-200">{error}</p>
        ) : student ? (
          <>
            <header className="mt-8">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Student details</p>
              <h1 className="mt-2 text-3xl font-bold text-white">{student.name}</h1>
            </header>

            <section className="mt-6 overflow-hidden rounded-xl border border-cyan-500/15">
              <h2 className="bg-slate-900 px-4 py-3 text-lg font-semibold">Profile data</h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-slate-900/70 text-xs uppercase text-cyan-200"><tr><th className="px-4 py-3">Field</th><th className="px-4 py-3">Data</th></tr></thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/30">
                    {profileRows.map(([label, value]) => <tr key={label}><th className="w-64 px-4 py-3 font-medium text-slate-300">{label}</th><td className="px-4 py-3 text-white">{value || '—'}</td></tr>)}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-8 overflow-hidden rounded-xl border border-cyan-500/15">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-4 py-3">
                <h2 className="text-lg font-semibold">Internship application data</h2>
                <span className="text-sm text-cyan-200">{student.internships?.length || 0} applications</span>
              </div>
              {student.internships?.length ? <div className="overflow-x-auto">
                <table className="w-full min-w-[1500px] text-left text-sm">
                  <thead className="bg-slate-900/70 text-xs uppercase text-cyan-200">
                    <tr>{['Internship title', 'Duration', 'Status', 'College', 'Mobile', 'Aadhaar', 'Address', 'Applied on'].map((heading) => <th key={heading} className="px-4 py-3">{heading}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/30">
                    {student.internships.map((application) => (
                      <tr key={`${application.slug}-${application.appliedAt}`} className="align-top text-slate-200">
                        <td className="px-4 py-3">{application.title || '—'}</td>
                        <td className="px-4 py-3">{application.duration || '—'}</td>
                        <td className="px-4 py-3 capitalize">{application.status || '—'}</td>
                        <td className="px-4 py-3">{application.collegeName || '—'}</td>
                        <td className="px-4 py-3">{application.mobileNumber || '—'}</td>
                        <td className="px-4 py-3">{application.adharCard || '—'}</td>
                        <td className="max-w-64 whitespace-normal px-4 py-3">{application.address || '—'}</td>
                        <td className="px-4 py-3">{application.appliedAt ? new Date(application.appliedAt).toLocaleString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div> : <p className="p-5 text-sm text-slate-400">No internship application data found for this student.</p>}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
