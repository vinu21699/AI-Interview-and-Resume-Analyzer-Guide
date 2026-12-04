import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 pb-8 pt-4">
      <div className="border-t border-[rgba(237,231,220,.13)] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 label-kicker text-[#6C7378]">
        <span>NEXHIRE. · CALIBRATED PLACEMENT ARCHIVE</span>
        <div className="flex items-center gap-6 text-[#9EA5A8]">
          <Link to="/resume-analyzer" className="hover:text-[#E8913C] transition-colors">Resume Audit</Link>
          <Link to="/project-defense" className="hover:text-[#E8913C] transition-colors">Project Viva</Link>
          <Link to="/coding-interview" className="hover:text-[#E8913C] transition-colors">Coding Sandbox</Link>
        </div>
      </div>
    </footer>
  );
}
