import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full bg-[#D7D6CE] border-t border-[#1B1D1A] py-3 px-4 sm:px-6 font-mono text-[11px] text-[#1B1D1A]">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>DOC-REF: NEXHIRE-2.0 // RESUME-BACKED ASSESSMENT ENGINE</span>
        <div className="flex items-center gap-4 uppercase">
          <Link to="/resume-analyzer" className="hover:underline">[ATS_SCAN]</Link>
          <Link to="/project-defense" className="hover:underline">[VIVA_MODULE]</Link>
          <Link to="/coding-interview" className="hover:underline">[SANDBOX]</Link>
        </div>
      </div>
    </footer>
  );
}
