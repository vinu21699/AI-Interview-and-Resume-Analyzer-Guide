import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 pb-6 pt-4">
      <div className="nb-card-charcoal px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <p className="font-mono font-bold text-[#ffe17c]">
          NexHire AI · Neo-Brutalist Placement Engine
        </p>
        <div className="flex items-center gap-5 text-xs font-bold text-[#b7c6c2]">
          <Link to="/resume-analyzer" className="hover:text-[#ffe17c] transition-colors">Resume Audit</Link>
          <Link to="/project-defense" className="hover:text-[#ffe17c] transition-colors">Project Viva</Link>
          <Link to="/coding-interview" className="hover:text-[#ffe17c] transition-colors">Coding Sandbox</Link>
        </div>
      </div>
    </footer>
  );
}
