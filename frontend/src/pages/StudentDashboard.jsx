import React, { useEffect, useRef, useState } from 'react';
import { FaBuilding, FaCertificate, FaCheckCircle, FaClipboardList, FaEnvelope, FaIdCard, FaUpload, FaUserCircle } from 'react-icons/fa';
import { readUserFromLocal } from '../domAuth/session';
import { downloadMyCertificate, getMyAssignmentSubmissions, getMyCertificates, getMyStudentProfileCard, getWeeklyAssignments, submitAssignment } from '../services/internshipService';
import { InstructionsText } from '../components/AssignmentInstructionsEditor';
import VerifyCertificate from './VerifyCertificate';

const studentSections = [
  { id: 'Profile details', icon: FaUserCircle },
  { id: 'Certificate', icon: FaCertificate },
  { id: 'Verify Certificate', icon: FaCheckCircle },
  { id: 'Assignment Upload', icon: FaUpload },
  { id: 'Assignments', icon: FaClipboardList },
  { id: 'Assignment Approval', icon: FaCheckCircle },
];

export default function StudentDashboard() {
  const [user] = useState(() => readUserFromLocal());
  const [studentCard, setStudentCard] = useState(() => ({ studentId: '', name: user?.name || 'Student', email: user?.email || '', companyName: 'Not assigned', internshipDomain: '' }));
  const [loadingStudentCard, setLoadingStudentCard] = useState(true);
  const [studentCardError, setStudentCardError] = useState('');
  const [activeSection, setActiveSection] = useState('Profile details');
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(true);
  const [certificateError, setCertificateError] = useState('');
  const [certificateRefreshKey, setCertificateRefreshKey] = useState(0);
  const [downloadingCertificateId, setDownloadingCertificateId] = useState('');
  const [assignmentSubmissions, setAssignmentSubmissions] = useState([]);
  const [weeklyAssignments, setWeeklyAssignments] = useState([]);
  const [loadingWeeklyAssignments, setLoadingWeeklyAssignments] = useState(true);
  const [weeklyAssignmentError, setWeeklyAssignmentError] = useState('');
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [assignmentError, setAssignmentError] = useState('');
  const [assignmentSuccess, setAssignmentSuccess] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [uploadingAssignment, setUploadingAssignment] = useState(false);
  const assignmentInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    getMyStudentProfileCard()
      .then((response) => {
        if (!cancelled && response?.profile) setStudentCard(response.profile);
      })
      .catch((error) => {
        if (!cancelled) setStudentCardError(error?.response?.data?.message || 'Could not load your student ID card.');
      })
      .finally(() => {
        if (!cancelled) setLoadingStudentCard(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (activeSection !== 'Certificate') return undefined;
    let cancelled = false;
    setLoadingCertificates(true);
    setCertificateError('');
    getMyCertificates()
      .then((response) => {
        if (!cancelled) setCertificates(response?.certificates || []);
      })
      .catch((error) => {
        if (!cancelled) {
          setCertificateError(error?.response?.data?.message || 'Could not load your certificates.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCertificates(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSection, certificateRefreshKey]);

  useEffect(() => {
    let cancelled = false;
    getMyAssignmentSubmissions()
      .then((response) => { if (!cancelled) setAssignmentSubmissions(response?.submissions || []); })
      .catch((error) => { if (!cancelled) setAssignmentError(error?.response?.data?.message || 'Could not load your submissions.'); })
      .finally(() => { if (!cancelled) setLoadingAssignments(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (activeSection !== 'Assignment Approval') return undefined;
    let cancelled = false;
    setLoadingAssignments(true);
    setAssignmentError('');
    getMyAssignmentSubmissions()
      .then((response) => { if (!cancelled) setAssignmentSubmissions(response?.submissions || []); })
      .catch((error) => { if (!cancelled) setAssignmentError(error?.response?.data?.message || 'Could not load assignment approval status.'); })
      .finally(() => { if (!cancelled) setLoadingAssignments(false); });
    return () => { cancelled = true; };
  }, [activeSection]);

  useEffect(() => {
    let cancelled = false;
    getWeeklyAssignments()
      .then((response) => { if (!cancelled) setWeeklyAssignments(response?.assignments || []); })
      .catch((error) => { if (!cancelled) setWeeklyAssignmentError(error?.response?.data?.message || 'Could not load weekly assignments.'); })
      .finally(() => { if (!cancelled) setLoadingWeeklyAssignments(false); });
    return () => { cancelled = true; };
  }, []);

  const handleDownloadCertificate = async (certificate) => {
    setDownloadingCertificateId(certificate.id);
    setCertificateError('');
    try {
      const pdf = await downloadMyCertificate(certificate.id);
      const url = URL.createObjectURL(pdf);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Nexus-SDR-Certificate-${certificate.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setCertificateError(error?.response?.data?.message || 'Could not download this certificate.');
    } finally {
      setDownloadingCertificateId('');
    }
  };

  const handleAssignmentSubmit = async (event) => {
    event.preventDefault();
    setAssignmentError('');
    setAssignmentSuccess('');
    if (!assignmentFile) return setAssignmentError('Choose a PDF file to upload.');
    if (assignmentFile.size > 10 * 1024 * 1024) return setAssignmentError('The PDF must be 10 MB or smaller.');
    const formData = new FormData();
    formData.append('assignmentTitle', assignmentTitle);
    formData.append('assignment', assignmentFile);
    setUploadingAssignment(true);
    try {
      const response = await submitAssignment(formData);
      setAssignmentSubmissions((current) => [response.submission, ...current]);
      setAssignmentTitle('');
      setAssignmentFile(null);
      if (assignmentInputRef.current) assignmentInputRef.current.value = '';
      setAssignmentSuccess(response.message || 'Assignment uploaded successfully.');
    } catch (error) {
      setAssignmentError(error?.response?.data?.message || 'Could not upload this assignment.');
    } finally {
      setUploadingAssignment(false);
    }
  };

  const renderProfile = () => (
    <section className="rounded-3xl border border-cyan-500/10 bg-slate-900/80 p-6 shadow-xl shadow-black/10 sm:p-8">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Your account</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Profile Details</h1>
        <p className="mt-2 text-sm text-slate-400">Your student account information.</p>
      </div>
      {studentCardError && <p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{studentCardError}</p>}
      {loadingStudentCard ? (
        <p className="mb-6 rounded-2xl bg-slate-950/50 px-4 py-5 text-sm text-slate-300">Loading your student ID card...</p>
      ) : (
        <article className="relative isolate mb-6 overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-indigo-600 via-blue-700 to-cyan-800 p-6 shadow-2xl shadow-cyan-950/30 sm:p-8">
          <div aria-hidden="true" className="absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full border-[28px] border-white/5" />
          <div aria-hidden="true" className="absolute -bottom-28 right-24 -z-10 h-56 w-56 rounded-full bg-cyan-300/10 blur-2xl" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl text-white ring-1 ring-white/20"><FaIdCard aria-hidden="true" /></div>
              <div>
                <p className="text-lg font-bold tracking-wide text-white">Nexus SDR</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">Student identity card</p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-200/25 bg-emerald-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100">Student</span>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-indigo-700 shadow-lg sm:h-20 sm:w-20 sm:text-3xl">
              {(studentCard.name || 'S').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/75">Student name</p>
              <h2 className="mt-1 break-words text-2xl font-bold text-white sm:text-3xl">{studentCard.name || 'Student'}</h2>
              <p className="mt-2 flex min-w-0 items-center gap-2 break-all text-sm text-blue-50"><FaEnvelope className="shrink-0" aria-hidden="true" />{studentCard.email || 'Email unavailable'}</p>
            </div>
          </div>
          <div className="mt-7 grid gap-4 border-t border-white/20 pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-100/75">Student ID</p>
              <p className="mt-1 break-all font-mono text-sm font-semibold tracking-wide text-white">{studentCard.studentId || 'Unavailable'}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-100/75">Company</p>
              <p className="mt-1 flex items-center gap-2 break-words text-sm font-semibold text-white"><FaBuilding className="shrink-0" aria-hidden="true" />{studentCard.companyName || 'Not assigned'}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-100/75">Internship Domain</p>
              <p className="mt-1 break-words text-sm font-semibold text-white">{studentCard.internshipDomain || 'Not assigned'}</p>
            </div>
          </div>
        </article>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Full name</p>
          <p className="mt-2 text-lg font-semibold text-white">{user?.name || 'Student'}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Email address</p>
          <p className="mt-2 break-all text-lg font-semibold text-white">{user?.email || 'â€”'}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Account type</p>
          <p className="mt-2 text-lg font-semibold capitalize text-cyan-200">{user?.role || 'student'}</p>
        </div>
      </div>
    </section>
  );

  const renderCertificates = () => (
    <section className="rounded-3xl border border-cyan-500/10 bg-slate-900/80 p-6 shadow-xl shadow-black/10 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Achievements</p>
          <h1 className="mt-2 text-3xl font-bold text-white">My Certificates</h1>
          <p className="mt-2 text-sm text-slate-400">Certificates issued by the internship administrator appear here.</p>
        </div>
        <div className="flex items-center gap-3">
          {certificates.length > 0 && (
            <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              {certificates.length} issued
            </span>
          )}
          <button
            type="button"
            onClick={() => setCertificateRefreshKey((current) => current + 1)}
            disabled={loadingCertificates}
            className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingCertificates ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {certificateError && <p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{certificateError}</p>}
      {loadingCertificates ? (
        <p className="rounded-2xl bg-slate-950/50 px-4 py-6 text-sm text-slate-300">Loading certificates...</p>
      ) : certificates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-xl text-cyan-200">â–¤</div>
          <p className="mt-4 font-semibold text-white">No certificates yet</p>
          <p className="mt-1 text-sm text-slate-400">An issued certificate will appear here when it is ready.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {certificates.map((certificate) => (
            <article key={certificate.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/15 bg-emerald-500/[0.04] p-4 sm:p-5">
              <div>
                <h2 className="font-semibold text-white">{certificate.internshipTitle}</h2>
                <p className="mt-1 text-sm text-slate-300">{certificate.internshipDuration}</p>
                <p className="mt-2 text-xs font-semibold tracking-wide text-emerald-300">Certificate No: {certificate.certificateNumber || 'â€”'}</p>
                <p className="mt-1 text-xs text-slate-400">Issued {certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString() : ''}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadCertificate(certificate)}
                disabled={downloadingCertificateId === certificate.id}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {downloadingCertificateId === certificate.id ? 'Preparing PDF...' : 'Download certificate'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const renderAssignmentUpload = () => (
    <section className="rounded-3xl border border-cyan-500/10 bg-slate-900/80 p-6 shadow-xl shadow-black/10 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Learning workspace</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Assignment Upload</h1>
        <p className="mt-2 text-sm text-slate-400">Upload your completed assignment as a PDF and track your submissions here.</p>
      </div>
      <form onSubmit={handleAssignmentSubmit} className="mb-7 rounded-2xl border border-white/10 bg-slate-950/50 p-5 sm:p-6">
        <label htmlFor="assignment-title" className="block text-sm font-medium text-slate-200">Assignment title</label>
        <input id="assignment-title" value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} maxLength={120} required placeholder="e.g. Week 1 project report" className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50" />
        <label htmlFor="assignment-file" className="mt-5 block text-sm font-medium text-slate-200">PDF file <span className="text-slate-400">(up to 10 MB)</span></label>
        <input ref={assignmentInputRef} id="assignment-file" type="file" accept="application/pdf,.pdf" required onChange={(event) => setAssignmentFile(event.target.files?.[0] || null)} className="mt-2 block w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500/15 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-cyan-200" />
        {assignmentFile && <p className="mt-2 text-xs text-slate-400">Selected: {assignmentFile.name}</p>}
        {assignmentError && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{assignmentError}</p>}
        {assignmentSuccess && <p role="status" className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{assignmentSuccess}</p>}
        <button type="submit" disabled={uploadingAssignment} className="mt-5 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60">{uploadingAssignment ? 'Uploading...' : 'Upload assignment'}</button>
      </form>
      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">Your submissions</h2>
        {loadingAssignments ? <p className="rounded-2xl bg-slate-950/50 px-4 py-6 text-sm text-slate-300">Loading submissions...</p> : assignmentSubmissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-8 text-center text-sm text-slate-400">You have not uploaded any assignments yet.</div>
        ) : (
          <div className="space-y-3">{assignmentSubmissions.map((submission) => (
            <article key={submission.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <div><p className="font-semibold text-white">{submission.assignmentTitle}</p><p className="mt-1 text-sm text-slate-400">{submission.filename} Â· {(submission.size / (1024 * 1024)).toFixed(2)} MB</p></div>
              <p className="text-xs text-slate-400">Submitted {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : ''}</p>
            </article>
          ))}</div>
        )}
      </div>
      <div className="hidden">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-xl text-cyan-200">â–£</div>
        <p className="mt-4 font-semibold text-white">No assignments assigned yet</p>
        <p className="mt-1 text-sm text-slate-400">When an assignment is assigned to you, it will appear in this section.</p>
      </div>
    </section>
  );

  const renderWeeklyAssignments = () => {
    const assignmentsByWeek = weeklyAssignments.reduce((groups, assignment) => {
      const weekKey = String(assignment.weekNumber || 'Other');
      const fieldKey = assignment.field || '__general__';
      groups[weekKey] ||= {};
      groups[weekKey][fieldKey] ||= [];
      groups[weekKey][fieldKey].push(assignment);
      return groups;
    }, {});
    const sortedWeeks = Object.keys(assignmentsByWeek).sort((a, b) => Number(a) - Number(b));

    return (
    <section className="rounded-3xl border border-cyan-500/10 bg-slate-900/80 p-6 shadow-xl shadow-black/10 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Weekly learning plan</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Assignments</h1>
        <p className="mt-2 text-sm text-slate-400">Your administrator’s assignments are organized by week and internship domain.</p>
      </div>
      {weeklyAssignmentError && <p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{weeklyAssignmentError}</p>}
      {loadingWeeklyAssignments ? (
        <p className="rounded-2xl bg-slate-950/50 px-4 py-6 text-sm text-slate-300">Loading assignments...</p>
      ) : weeklyAssignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-10 text-center text-sm text-slate-400">No weekly assignments have been shared yet.</div>
      ) : (
        <div className="space-y-7">{sortedWeeks.map((week) => (
          <section key={week} aria-label={`Week ${week} assignments`}>
            <div className="mb-3 flex items-center gap-3">
              <span className="rounded-lg bg-cyan-500/10 px-3 py-1.5 text-sm font-bold text-cyan-200">Week {week}</span>
              <span className="text-xs text-slate-400">{Object.values(assignmentsByWeek[week]).flat().length} assignments</span>
              <span className="h-px flex-1 bg-slate-800" />
            </div>
            <div className="space-y-4">
              {Object.entries(assignmentsByWeek[week]).map(([fieldKey, domainAssignments]) => {
                const normalizedStudentDomain = String(studentCard.internshipDomain || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                const fieldTitle = fieldKey === '__general__'
                  ? 'General'
                  : normalizedStudentDomain === fieldKey
                    ? studentCard.internshipDomain
                    : fieldKey.split('-').map((word) => word ? `${word[0].toUpperCase()}${word.slice(1)}` : '').join(' ');
                return (
                  <div key={fieldKey} className="rounded-2xl border border-slate-800 bg-slate-950/35 p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-semibold text-cyan-100">{fieldTitle}</h2>
                      <span className="text-xs text-slate-500">{domainAssignments.length} {domainAssignments.length === 1 ? 'assignment' : 'assignments'}</span>
                    </div>
                    <div className="space-y-4">
                      {domainAssignments.map((assignment) => {
                        const dueAt = assignment.dueAt ? new Date(assignment.dueAt) : null;
                        const dueDay = dueAt ? new Date(dueAt) : null;
                        const today = new Date();
                        if (dueDay) dueDay.setHours(0, 0, 0, 0);
                        today.setHours(0, 0, 0, 0);
                        const isOverdue = dueDay && dueDay < today;
                        return (
                          <article key={assignment.id} className="overflow-hidden rounded-xl border border-cyan-400/15 bg-slate-900/70">
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 p-4 sm:p-5">
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">{fieldTitle} · Week {assignment.weekNumber}</p>
                                <h3 className="mt-1.5 text-lg font-bold text-white">{assignment.title}</h3>
                              </div>
                              <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${isOverdue ? 'bg-red-500/10 text-red-200' : 'bg-amber-500/10 text-amber-200'}`}>
                                {dueAt ? `${isOverdue ? 'Past due' : 'Due'} ${dueAt.toLocaleDateString()}` : 'No due date'}
                              </span>
                            </div>
                            <div className="grid gap-3 border-b border-slate-800 p-4 text-xs sm:grid-cols-2 sm:p-5">
                              <div><p className="text-slate-500">Shared on</p><p className="mt-1 text-slate-200">{assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : '—'}</p></div>
                              {assignment.registrationStart && assignment.registrationEnd && <div><p className="text-slate-500">Application period</p><p className="mt-1 text-slate-200">{new Date(assignment.registrationStart).toLocaleDateString()} – {new Date(assignment.registrationEnd).toLocaleDateString()}</p></div>}
                            </div>
                            <div className="p-4 sm:p-5">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Assignment instructions</p>
                              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                                <InstructionsText html={assignment.description} className="text-slate-200 [&_h2]:my-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:my-2 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol]:list-decimal [&_ul]:list-disc" />
                              </div>
                              <button type="button" onClick={() => { setAssignmentTitle(assignment.title); setAssignmentSuccess(''); setAssignmentError(''); setActiveSection('Assignment Upload'); }} className="mt-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:opacity-90">Submit assignment</button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}</div>
      )}
    </section>
    );
  };

  const renderAssignmentApprovals = () => (
    <section className="rounded-3xl border border-cyan-500/10 bg-slate-900/80 p-6 shadow-xl shadow-black/10 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Submission review</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Assignment Approval</h1>
        <p className="mt-2 text-sm text-slate-400">Check the review status of assignments you have uploaded.</p>
      </div>
      {assignmentError && <p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{assignmentError}</p>}
      {loadingAssignments ? (
        <p className="rounded-2xl bg-slate-950/50 px-4 py-6 text-sm text-slate-300">Loading approval status...</p>
      ) : assignmentSubmissions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-8 text-center text-sm text-slate-400">Upload an assignment first to see its approval status here.</p>
      ) : (
        <div className="space-y-3">
          {assignmentSubmissions.map((submission) => {
            const isApproved = submission.approvalStatus === 'approved';
            return (
              <article key={submission.id} className={`rounded-2xl border p-4 sm:p-5 ${isApproved ? 'border-emerald-400/20 bg-emerald-500/[0.06]' : 'border-amber-400/15 bg-amber-500/[0.04]'}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-white">{submission.assignmentTitle}</h2>
                    <p className="mt-1 text-sm text-slate-400">{submission.filename} · Submitted {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'recently'}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${isApproved ? 'bg-emerald-500/15 text-emerald-200' : 'bg-amber-500/15 text-amber-200'}`}>
                    {isApproved ? 'Approved' : 'Pending review'}
                  </span>
                </div>
                {isApproved ? (
                  <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-100">
                    <FaCheckCircle className="shrink-0" aria-hidden="true" /> Your assignment has been approved by the admin.
                    {submission.approvedAt && <span className="text-emerald-200/70">{new Date(submission.approvedAt).toLocaleDateString()}</span>}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-amber-100/80">Your assignment was submitted and is waiting for admin review.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(45,212,191,0.13),_transparent_28%),linear-gradient(180deg,#010d18_0%,#071b26_100%)] text-slate-100">
      <aside className="fixed left-0 top-[70px] z-20 hidden h-[calc(100vh-70px)] w-[260px] flex-col border-r border-cyan-500/10 bg-slate-950/90 px-4 py-6 shadow-2xl shadow-cyan-950/20 backdrop-blur-sm md:flex">
        <div className="mb-7 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-lg font-bold text-slate-950 shadow-lg shadow-cyan-500/20">
            {(user?.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{user?.name || 'Student'}</p>
            <p className="truncate text-xs text-slate-400">Student account</p>
          </div>
        </div>

        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Workspace</p>
        <nav className="space-y-2" aria-label="Student dashboard sections">
          {studentSections.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(id)}
              aria-current={activeSection === id ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${activeSection === id
                ? 'bg-[#10293f] text-white ring-1 ring-cyan-400/20 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.12)]'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${activeSection === id ? 'bg-cyan-400/10 text-cyan-200' : 'text-slate-400'}`} aria-hidden="true">
                <Icon className="h-4 w-4" />
              </span>
              <span>{id}</span>
              {activeSection === id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300" />}
            </button>
          ))}
        </nav>

      </aside>

      <div className="pb-10 pt-[88px] md:ml-[260px] md:pt-[94px]">
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cyan-500/10 bg-slate-900/70 p-5 shadow-lg shadow-black/10 sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Student workspace</p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Welcome, {user?.name || 'Student'}</h1>
              <p className="mt-1 text-sm text-slate-400">Manage your profile, certificates, and assignments.</p>
            </div>
          </header>

          <div className="mb-5 grid grid-cols-2 gap-2 md:hidden" aria-label="Student dashboard navigation">
            {studentSections.map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-semibold transition ${activeSection === id ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-100' : 'border-white/10 bg-slate-900/70 text-slate-400'}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{id}</span>
              </button>
            ))}
          </div>

          {activeSection === 'Profile details' && renderProfile()}
          {activeSection === 'Certificate' && renderCertificates()}
          {activeSection === 'Verify Certificate' && <VerifyCertificate embedded />}
          {activeSection === 'Assignment Upload' && renderAssignmentUpload()}
          {activeSection === 'Assignments' && renderWeeklyAssignments()}
          {activeSection === 'Assignment Approval' && renderAssignmentApprovals()}
        </main>
      </div>
    </div>
  );
}

