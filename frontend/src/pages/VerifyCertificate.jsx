import React, { useEffect, useState } from 'react';
import { FaCertificate, FaCheckCircle, FaSearch, FaTimesCircle } from 'react-icons/fa';
import { getVerifiedCertificatePreview, verifyCertificate } from '../services/internshipService';

export default function VerifyCertificate({ embedded = false }) {
  const [certificateNumber, setCertificateNumber] = useState('');
  const [certificate, setCertificate] = useState(null);
  const [certificatePreviewUrl, setCertificatePreviewUrl] = useState('');
  const [verifiedNumber, setVerifiedNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (certificatePreviewUrl) URL.revokeObjectURL(certificatePreviewUrl);
  }, [certificatePreviewUrl]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const number = certificateNumber;
    if (!number.trim()) {
      setError('Enter a certificate number to verify.');
      setCertificate(null);
      setVerifiedNumber('');
      return;
    }

    setLoading(true);
    setError('');
    setCertificate(null);
    setCertificatePreviewUrl((currentUrl) => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      return '';
    });
    setVerifiedNumber(number);
    try {
      const result = await verifyCertificate(number);
      if (result?.valid) {
        const pdf = await getVerifiedCertificatePreview(number);
        setCertificate(result.certificate);
        setCertificatePreviewUrl(URL.createObjectURL(pdf));
      } else {
        setCertificate(false);
      }
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Certificate verification is temporarily unavailable. Please try again.');
      setVerifiedNumber('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={embedded ? 'text-slate-100' : 'min-h-[70vh] bg-slate-950 px-4 py-14 text-slate-100 sm:px-6 lg:px-8'}>
      <div className="mx-auto max-w-3xl">
        <section className="overflow-hidden rounded-3xl border border-cyan-400/15 bg-slate-900/80 shadow-2xl shadow-cyan-950/20">
          <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/70 p-7 sm:p-10">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-2xl text-cyan-200">
              <FaCertificate aria-hidden="true" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Nexus SDR verification</p>
            <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Verify a Certificate</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Enter the certificate number printed on the certificate to check that it was issued by Nexus SDR.
            </p>
          </div>

          <div className="p-7 sm:p-10">
            <form onSubmit={handleSubmit} className="space-y-3">
              <label htmlFor="certificate-number" className="block text-sm font-semibold text-slate-200">Certificate number</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="certificate-number"
                  name="certificateNumber"
                  type="text"
                  autoComplete="off"
                  maxLength={40}
                  value={certificateNumber}
                  onChange={(event) => setCertificateNumber(event.target.value)}
                  placeholder="e.g. IH-2026-AB12CD34EF56"
                  className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  aria-describedby={error ? 'certificate-verify-error' : undefined}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-cyan-500 disabled:cursor-wait disabled:opacity-60"
                >
                  <FaSearch aria-hidden="true" />
                  {loading ? 'Verifying...' : 'Verify certificate'}
                </button>
              </div>
              {error && <p id="certificate-verify-error" role="alert" className="text-sm text-red-300">{error}</p>}
            </form>

            {verifiedNumber && !loading && !error && certificate && (
              <section className="mt-8" aria-live="polite">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-200">
                  <FaCheckCircle aria-hidden="true" /> Certificate verified
                </div>
                <div className="overflow-hidden rounded-xl shadow-2xl shadow-black/30" onContextMenu={(event) => event.preventDefault()}>
                  {certificatePreviewUrl && (
                    <iframe
                      title={`Verified certificate for ${certificate.name}`}
                      src={`${certificatePreviewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                      className="aspect-[842/595] w-full bg-white"
                    />
                  )}
                </div>
                <p className="mt-3 text-center text-xs text-slate-400">This is the issued certificate from our records. Download controls are hidden.</p>
              </section>
            )}

            {verifiedNumber && !loading && !error && certificate === false && (
              <section className="mt-8 flex items-start gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.07] p-5" role="status" aria-live="polite">
                <FaTimesCircle className="mt-0.5 shrink-0 text-xl text-rose-300" aria-hidden="true" />
                <div>
                  <h2 className="font-bold text-rose-200">Certificate not found</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-300">No issued certificate matches <span className="font-mono text-white">{verifiedNumber}</span>. Check the number and try again.</p>
                </div>
              </section>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
