import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full max-w-6xl mx-auto px-4 pb-8 pt-4">
      <div className="border-t border-stone-200/80 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#78716C]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB7B2]" />
          <span>softly × nexhire studio</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/resume-analyzer" className="hover:text-[#292524] transition-colors">Resume audit</Link>
          <Link to="/project-defense" className="hover:text-[#292524] transition-colors">Project viva</Link>
          <Link to="/coding-interview" className="hover:text-[#292524] transition-colors">Coding sandbox</Link>
        </div>
      </div>
    </footer>
  );
}
