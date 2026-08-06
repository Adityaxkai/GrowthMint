"use client";

import Link from "next/link";
import { Twitter, Instagram, Linkedin, Github } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import FooterGlobe from "./FooterGlobe";

function StaticHUDCard({ children, accentColor, rotateY = 0, rotateX = 0 }) {
  return (
    <div 
      className="relative w-full rounded-2xl border p-5 select-none overflow-hidden transition-all duration-300 hover:shadow-md hover:scale-[1.02] backdrop-blur-md"
      style={{
        transform: `perspective(800px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
        transformStyle: "preserve-3d",
        borderColor: "rgba(0, 0, 0, 0.08)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.04) 100%), var(--theme-card-bg, rgba(255,255,255,0.85))",
        boxShadow: "0 10px 25px rgba(0, 0, 0, 0.04)",
      }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl" style={{ backgroundColor: accentColor }} />
      <div className="relative z-10 h-full flex flex-col justify-between font-sans text-left" style={{ color: "var(--theme-text)" }}>
        {children}
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-white/10 pt-20 pb-10 px-6 md:px-12 mt-20 relative z-10">
      {/* ── Tilted HUD Cards Row ── */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
        
        {/* Card 1: Client Trust */}
        <StaticHUDCard accentColor="#6366f1" rotateY={12} rotateX={4}>
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-bold tracking-wider text-indigo-500">CLIENT TRUST</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-semibold text-slate-400">LIVE</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-extrabold tracking-tight" style={{ color: "var(--theme-text)" }}>100+</span>
            <span className="text-[11px] font-semibold text-slate-500">Brands Trust GrowthMint</span>
          </div>
          <div className="w-full mt-2">
            <div className="w-full h-1.5 bg-indigo-500/10 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full w-[88%]" />
            </div>
            <div className="flex justify-between items-center mt-1 text-[9px] font-medium text-slate-500">
              <span>89% Satisfaction Rate</span>
              <span>★★★★★</span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/40 w-full">
            <div className="flex -space-x-1.5">
              {["#6366f1","#10b981","#f59e0b","#3b82f6","#ec4899"].map((col, i) => (
                <div 
                  key={i} 
                  className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-[8px] font-bold text-white shadow-sm"
                  style={{ backgroundColor: col }}
                >
                  {["A","B","C","D","E"][i]}
                </div>
              ))}
            </div>
            <span className="text-[10px] font-medium text-slate-400">+95 more brands</span>
          </div>
        </StaticHUDCard>

        {/* Card 2: Growth Analytics */}
        <StaticHUDCard accentColor="#10b981" rotateY={-12} rotateX={4}>
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-bold tracking-wider text-emerald-500">GROWTH ANALYTICS</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[9px] font-semibold text-slate-400">TRACKED</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-extrabold tracking-tight text-emerald-500">+340%</span>
            <span className="text-[11px] font-semibold text-slate-500">Avg Client Growth</span>
          </div>
          <div className="flex items-end justify-between gap-3 h-14 mt-2 w-full">
            {[0.35, 0.50, 0.65, 0.82, 1.0].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center h-full justify-end">
                <div className="w-full bg-slate-500/10 rounded-t-sm relative h-full flex flex-col justify-end overflow-hidden">
                  <div 
                    className="w-full rounded-t-sm" 
                    style={{ 
                      height: `${h * 100}%`,
                      background: "linear-gradient(to top, rgba(16,185,129,0.3), rgba(16,185,129,1))" 
                    }} 
                  />
                </div>
                <span className="text-[8px] font-semibold text-slate-400 mt-1">{["Feb","Mar","Apr","May","Jun"][i]}</span>
              </div>
            ))}
          </div>
        </StaticHUDCard>

        {/* Card 3: Client Reviews */}
        <StaticHUDCard accentColor="#f59e0b" rotateY={10} rotateX={-4}>
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-bold tracking-wider text-amber-500">CLIENT REVIEWS</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[9px] font-semibold text-slate-400">VERIFIED</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-extrabold tracking-tight text-slate-900">4.9</span>
            <span className="text-xl text-amber-500">★</span>
            <span className="text-[11px] font-semibold text-slate-500">127 Reviews</span>
          </div>
          <div className="flex flex-col gap-1.5 mt-2 w-full">
            {[
              { name: "Rahul M.", review: "Best agency ever!" },
              { name: "Sara K.", review: "Incredible ROI guaranteed" }
            ].map((r, i) => (
              <div 
                key={i} 
                className="flex items-center justify-between px-2 py-0.5 rounded-lg border border-amber-500/10 bg-amber-500/5 text-[9px] font-medium w-full"
              >
                <span className="font-bold text-amber-600">{r.name}</span>
                <span className="text-slate-500 italic truncate max-w-[90px]">"{r.review}"</span>
                <span className="text-amber-500">★★★★★</span>
              </div>
            ))}
          </div>
        </StaticHUDCard>

        {/* Card 4: Project Dashboard */}
        <StaticHUDCard accentColor="#3b82f6" rotateY={-10} rotateX={-4}>
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-bold tracking-wider text-blue-500">PROJECT DASHBOARD</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[9px] font-semibold text-slate-400">ACTIVE</span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-1 pt-1 w-full">
            <div className="flex flex-col">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">47</span>
              <span className="text-[9px] font-semibold text-blue-500 uppercase">Active Projects</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="flex flex-col text-right">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">12</span>
              <span className="text-[9px] font-semibold text-slate-400 uppercase">Countries</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 w-full mt-2 border-t border-slate-200 pt-2">
            {[
              { label: "Web Development", pct: 92, col: "#6366f1" },
              { label: "AI Automation", pct: 78, col: "#10b981" }
            ].map((s, i) => (
              <div key={i} className="w-full">
                <div className="flex justify-between text-[8px] font-semibold text-slate-400 mb-0.5">
                  <span>{s.label}</span>
                  <span style={{ color: s.col }}>{s.pct}%</span>
                </div>
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${s.pct}%`, backgroundColor: s.col }} />
                </div>
              </div>
            ))}
          </div>
        </StaticHUDCard>

      </div>

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 mb-16">
        {/* Left column: standard footer links */}
        <div className="w-full lg:w-3/5 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="text-left transition-colors duration-300" style={{ color: "var(--theme-text)" }}>
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-full bg-[var(--theme-text)] flex items-center justify-center transition-colors duration-300">
                <span className="font-bold text-xl transition-colors duration-300" style={{ color: "var(--background)" }}>G</span>
              </div>
              <span className="text-2xl font-bold tracking-tight">GrowthMint</span>
            </Link>
            <p className="text-sm leading-relaxed transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
              Building the digital future with state-of-the-art 3D web applications and comprehensive brand strategies.
            </p>
          </div>
          
          <div className="text-left">
            <h4 className="font-semibold mb-6 text-lg transition-colors duration-300" style={{ color: "var(--theme-text)" }}>Services</h4>
            <ul className="space-y-4 text-sm transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
              <li><Link href="#services" className="hover:opacity-70 transition-opacity">Website Development</Link></li>
              <li><Link href="#services" className="hover:opacity-70 transition-opacity">App Development</Link></li>
              <li><Link href="#services" className="hover:opacity-70 transition-opacity">Social Media Marketing</Link></li>
              <li><Link href="#services" className="hover:opacity-70 transition-opacity">Logo & Animation</Link></li>
            </ul>
          </div>

          <div className="text-left">
            <h4 className="font-semibold mb-6 text-lg transition-colors duration-300" style={{ color: "var(--theme-text)" }}>Connect</h4>
            <div className="flex flex-col gap-4">
              <p className="text-sm text-slate-500 font-medium">Join our network and follow our updates.</p>
              <div className="flex items-center gap-3.5" style={{ color: "var(--theme-text-muted)" }}>
                <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Twitter className="w-4 h-4" /></a>
                <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Instagram className="w-4 h-4" /></a>
                <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Linkedin className="w-4 h-4" /></a>
                <a href="#" className="hover:opacity-100 opacity-60 transition-opacity p-2 rounded-full border border-white/10"><Github className="w-4 h-4" /></a>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive holographic globe */}
        <div className="w-full lg:w-2/5 h-[340px] relative pointer-events-auto" style={{ minWidth: "280px" }}>
          <Canvas camera={{ position: [0, 0, 3.8], fov: 45 }}>
            <ambientLight intensity={1.2} />
            <directionalLight position={[6, 8, 6]} intensity={1.5} />
            <Environment preset="studio" />
            <FooterGlobe />
          </Canvas>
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
