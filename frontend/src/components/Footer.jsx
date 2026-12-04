import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 pb-6 pt-4">
      <div className="tenebrism-card rounded-full px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9C8E7E] border border-[#E6BE7A]/18">
        <p className="font-mono text-[11px] text-[#C5B8A8]">
          NexHire Atelier • Chiaroscuro Placement Engine
        </p>
        <div className="flex items-center gap-5 text-[11px] font-mono">
          <Link to="/resume-analyzer" className="hover:text-[#DCA95B] transition-colors">Resume Audit</Link>
          <Link to="/project-defense" className="hover:text-[#DCA95B] transition-colors">Project Viva</Link>
          <Link to="/coding-interview" className="hover:text-[#DCA95B] transition-colors">Coding Sandbox</Link>
        </div>
      </div>
    </footer>
  );
}
