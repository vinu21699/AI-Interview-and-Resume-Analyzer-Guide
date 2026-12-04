import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 pb-6 pt-4">
      <div className="aurora-glass rounded-2xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border border-white/[0.1]">
        <p className="font-mono text-[11px] bg-gradient-to-r from-slate-300 to-cyan-200 bg-clip-text text-transparent">
          NexHire Aurora Studio • Resume-driven placement intelligence
        </p>
        <div className="flex items-center gap-5 text-[11px]">
          <Link to="/resume-analyzer" className="hover:text-cyan-300 transition-colors">Resume ATS</Link>
          <Link to="/project-defense" className="hover:text-rose-300 transition-colors">Project Viva</Link>
          <Link to="/coding-interview" className="hover:text-emerald-300 transition-colors">Coding Sandbox</Link>
        </div>
      </div>
    </footer>
  );
}
