import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { readUserFromLocal } from '../../domAuth/session';
import { getCurrentUser, getInternshipOpportunity, submitInternshipApplication } from '../../services/internshipService';

const MAX_RESUME_SIZE = 3 * 1024 * 1024;

export default function InternshipApplication() {
  const { slug } = useParams();
  const [internship, setInternship] = useState(null);
  const [loadingInternship, setLoadingInternship] = useState(true);
  const storedUser = readUserFromLocal();
  const storedUserName = storedUser?.name || '';
  const storedUserEmail = storedUser?.email || '';
  const [applicationForm, setApplicationForm] = useState({
    name: storedUserName,
    email: storedUserEmail,
    adharCard: '',
    mobileNumber: '',
    address: '',
    collegeName: '',
    internshipDuration: '3 months',
    message: '',
    resume: null,
  });

  useEffect(() => {
    if (!storedUserEmail) return;

    getCurrentUser().then(({ user }) => {
      setApplicationForm((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email,
      }));
    }).catch((error) => {
      console.error('Unable to load registered user:', error);
      setApplicationForm((prev) => ({
        ...prev,
        email: prev.email || storedUserEmail,
      }));
    });
  }, [storedUserEmail]);

  useEffect(() => {
    let cancelled = false;
    setLoadingInternship(true);
    getInternshipOpportunity(slug)
      .then((response) => { if (!cancelled) setInternship(response?.opportunity || null); })
      .catch(() => { if (!cancelled) setInternship(null); })
      .finally(() => { if (!cancelled) setLoadingInternship(false); });
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (internship?.duration) setApplicationForm((current) => ({ ...current, internshipDuration: internship.duration }));
  }, [internship?.duration]);

  if (loadingInternship) {
    return <div className="min-h-screen bg-slate-950 px-6 py-24 text-center text-slate-300">Loading internship...</div>;
  }

  if (!internship) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-24 text-white">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-700 bg-slate-900 p-10 text-center">
          <p className="text-lg font-semibold text-indigo-300">Internship not found</p>
          <p className="mt-3 text-slate-400">This internship is not available right now.</p>
          <Link to="/internships" className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500">
            Back to internships
          </Link>
        </div>
      </div>
    );
  }

  const handleFormChange = (event) => {
    const { name, value, files } = event.target;

    if (name === 'resume' && files?.[0]) {
      const selectedFile = files[0];
      if (selectedFile.type !== 'application/pdf' || !selectedFile.name.toLowerCase().endsWith('.pdf')) {
        event.target.value = '';
        alert('Only PDF resumes are allowed.');
        return;
      }
      if (selectedFile.size > MAX_RESUME_SIZE) {
        event.target.value = '';
        alert('Resume must be 3 MB or smaller.');
        return;
      }
    }

    setApplicationForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmitApplication = async (event) => {
    event.preventDefault();

    if (!applicationForm.resume) {
      alert('Please upload a PDF resume up to 3 MB.');
      return;
    }

    if (applicationForm.resume.type !== 'application/pdf' || applicationForm.resume.size > MAX_RESUME_SIZE) {
      alert('Only PDF resumes up to 3 MB are allowed.');
      return;
    }

    const formData = new FormData();
    formData.append('name', applicationForm.name);
    formData.append('email', applicationForm.email);
    formData.append('adharCard', applicationForm.adharCard);
    formData.append('mobileNumber', applicationForm.mobileNumber);
    formData.append('address', applicationForm.address);
    formData.append('collegeName', applicationForm.collegeName);
    formData.append('internshipDuration', applicationForm.internshipDuration);
    formData.append('internshipField', internship.category || internship.title);
    formData.append('resume', applicationForm.resume);
    formData.append('internshipTitle', internship.title);
    formData.append('internshipSlug', internship.slug);
    formData.append('company', internship.company || 'Nexus SDR');
    formData.append('message', applicationForm.message || '');

    try {
      const result = await submitInternshipApplication(formData);

      alert(result?.message || 'Application submitted successfully.');
      setApplicationForm({
        name: '',
        email: '',
        adharCard: '',
        mobileNumber: '',
        address: '',
        collegeName: '',
                internshipDuration: internship.duration || '3 months',
                message: '',
                resume: null,
      });
    } catch (error) {
      console.error('Application submission failed:', error);
      alert(error.response?.data?.message || 'Application could not be submitted.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16 text-slate-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link to={`/internships/${internship.slug}`} className="inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200 mb-6">
          ← Back to internship details
        </Link>

        <div className="rounded-[32px] border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 md:p-8 lg:p-10">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.2em] text-indigo-300">Application</p>
            <h1 className="mt-3 text-4xl font-black text-white">Apply for {internship.title}</h1>
            {(internship.company || internship.location) && <p className="mt-3 text-lg text-slate-300">{[internship.company, internship.location].filter(Boolean).join(' • ')}</p>}
            <p className="mt-3 text-sm text-emerald-200">Sign in with your student account to submit this application.</p>
          </div>

          <form onSubmit={handleSubmitApplication} className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Full name</label>
              <input
                type="text"
                name="name"
                value={applicationForm.name}
                onChange={handleFormChange}
                placeholder="Enter your full name"
                maxLength={100}
                pattern="[A-Za-z .'-]+"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Email address</label>
              <input
                type="email"
                name="email"
                value={applicationForm.email}
                onChange={handleFormChange}
                placeholder="Your registered email"
                maxLength={254}
                readOnly
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
              <p className="mt-2 text-xs text-slate-400">Application confirmation will be sent to this registered email.</p>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Aadhar card number</label>
              <input
                type="text"
                name="adharCard"
                value={applicationForm.adharCard}
                onChange={handleFormChange}
                placeholder="Enter 12-digit Aadhar number"
                inputMode="numeric"
                maxLength={12}
                pattern="[0-9]{12}"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Mobile number</label>
              <input
                type="tel"
                name="mobileNumber"
                value={applicationForm.mobileNumber}
                onChange={handleFormChange}
                placeholder="Enter your mobile number"
                inputMode="tel"
                maxLength={15}
                pattern="[+]?[0-9 -]{10,15}"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Message / Query (optional)</label>
              <textarea
                name="message"
                value={applicationForm.message || ''}
                onChange={handleFormChange}
                maxLength={1000}
                rows={4}
                placeholder="Tell us if you have a question about this internship..."
                className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Address</label>
              <textarea
                name="address"
                value={applicationForm.address}
                onChange={handleFormChange}
                placeholder="Enter your current address"
                maxLength={500}
                required
                rows="3"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">College name</label>
              <input
                type="text"
                name="collegeName"
                value={applicationForm.collegeName}
                onChange={handleFormChange}
                placeholder="Enter your college name"
                maxLength={150}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Internship duration</label>
              <select
                name="internshipDuration"
                value={applicationForm.internshipDuration}
                onChange={handleFormChange}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white focus:border-indigo-400 focus:outline-none"
              >
                <option value="1 month">1 month</option>
                <option value="2 months">2 months</option>
                <option value="3 months">3 months</option>
                <option value="4 months">4 months</option>
                <option value="5 months">5 months</option>
                <option value="6 months">6 months</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-200">Resume</label>
              <input
                type="file"
                name="resume"
                onChange={handleFormChange}
                accept="application/pdf,.pdf"
                required
                className="w-full rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-500 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
              />
            </div>

            <div className="md:col-span-2 flex justify-end pt-2">
              <button
                type="submit"
                className="rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.01]"
              >
                Submit application
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
