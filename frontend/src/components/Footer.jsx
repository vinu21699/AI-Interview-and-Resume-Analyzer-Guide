import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 pb-8 pt-4">
      <div className="border-t border-slate-800 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-400">
        <p className="font-medium text-slate-300">
          NexHire AI · Executive Technical Placement Engine
        </p>
        <div className="flex items-center gap-6">
          <Link to="/resume-analyzer" className="hover:text-white transition-colors">Resume Audit</Link>
          <Link to="/project-defense" className="hover:text-white transition-colors">Project Viva</Link>
          <Link to="/coding-interview" className="hover:text-white transition-colors">Coding Sandbox</Link>
        </div>
      </div>
    </footer>
  );
}
