"use client";

import Link from "next/link";
import { Twitter, Instagram, Linkedin, Github } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 pt-20 pb-10 px-6 md:px-12 mt-20 relative z-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="md:col-span-2 text-left transition-colors duration-300" style={{ color: "var(--theme-text)" }}>
          <Link href="/" className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-full bg-[var(--theme-text)] flex items-center justify-center transition-colors duration-300">
              <span className="font-bold text-xl transition-colors duration-300" style={{ color: "var(--background)" }}>G</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">GrowthMint</span>
          </Link>
          <p className="max-w-sm text-base leading-relaxed transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
            Building the digital future with state-of-the-art 3D web applications and comprehensive brand strategies.
          </p>
        </div>
        
        <div>
          <h4 className="font-semibold mb-6 text-lg transition-colors duration-300" style={{ color: "var(--theme-text)" }}>Services</h4>
          <ul className="space-y-4 text-sm transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
            <li><Link href="#services" className="hover:opacity-70 transition-opacity">Website Development</Link></li>
            <li><Link href="#services" className="hover:opacity-70 transition-opacity">App Development</Link></li>
            <li><Link href="#services" className="hover:opacity-70 transition-opacity">Social Media Marketing</Link></li>
            <li><Link href="#services" className="hover:opacity-70 transition-opacity">Logo & Animation</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-6 text-lg transition-colors duration-300" style={{ color: "var(--theme-text)" }}>Connect</h4>
          <div className="flex items-center gap-4" style={{ color: "var(--theme-text-muted)" }}>
            <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Instagram className="w-5 h-5" /></a>
            <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Linkedin className="w-5 h-5" /></a>
            <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Github className="w-5 h-5" /></a>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between text-sm transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
        <p>&copy; {new Date().getFullYear()} GrowthMint. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <Link href="#" className="hover:text-black transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-black transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
