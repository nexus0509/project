import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../content/SiteContentProvider';
import Logo from '../assets/logo.png';

export default function Footer() {
  const { text } = useSiteContent();
  return (
    <footer className="reveal visible bg-slate-950 border-t border-slate-800/80 pt-16 pb-12 px-4 sm:px-6 lg:px-8 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-10 mb-16">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 font-bold text-xl text-white mb-4">
            <img src={Logo} alt="Nexus SDR logo" className="h-9 w-9 rounded-full object-contain" />
            <span>NEXUS SDR</span>
          </div>
          <p className="text-slate-400 mb-6 max-w-sm leading-relaxed">
            {text('footer.description', 'The premier destination connecting ambitious students with high-growth companies for impactful, career-launching internships.')}
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">For Students</h4>
          <ul className="space-y-3">
            {[
              ['Browse Internships', '/internships'],
              ['Application Paths', '/application-paths'],
              ['Career Services', '/services'],
              ['Verify Certificate', '/verify-certificate'],
            ].map(([item, href]) => (
              <li key={item}>
                <Link to={href} className="hover:text-indigo-400 transition-colors">{item}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">For Organizations</h4>
          <ul className="space-y-3">
            {[
              ['About Nexus SDR', '/about'],
              ['Browse Internships', '/internships'],
              ['Contact Support', '/contact-support'],
            ].map(([item, href]) => (
              <li key={item}>
                <Link to={href} className="hover:text-indigo-400 transition-colors">{item}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Company & Legal</h4>
          <ul className="space-y-3">
            {[
              { label: 'About Us', href: '/about' },
              { label: 'Verify Certificate', href: '/verify-certificate' },
              { label: 'Contact Support', href: '/contact-support' },
              { label: 'Privacy Policy', href: '/privacy-policy' },
              { label: 'Terms of Service', href: '/terms-of-service' },
              { label: 'Security', href: '/security' },
            ].map((item, idx) => (
              <li key={idx}>
                <Link to={item.href} className="hover:text-indigo-400 transition-colors">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Nexus SDR. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <Link to="/privacy-policy" className="hover:text-slate-400">Privacy</Link>
          <Link to="/terms-of-service" className="hover:text-slate-400">Terms</Link>
          <Link to="/privacy-policy#cookies" className="hover:text-slate-400">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}
