import Link from "next/link";
import { ArrowRight, MapPin, Truck } from "lucide-react";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-cyan-300/20 bg-[#071426] shadow-[0_30px_100px_rgba(0,0,0,0.38)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(34,211,238,0.18),transparent_32%),radial-gradient(circle_at_12%_90%,rgba(14,165,233,0.12),transparent_36%)]" />
      <div className="relative grid gap-10 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.02fr_.98fr] lg:items-center lg:px-14 lg:py-16">
        <div className="reveal relative z-10 grid content-center gap-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-200">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            Atlanta, Georgia · Nationwide Maps Setup
          </div>
          <div className="grid gap-4">
            <p className="text-sm font-bold uppercase tracking-[0.28em] text-slate-400">S7 Maps &amp; Moving</p>
            <h1 className="max-w-3xl font-display text-4xl font-black uppercase leading-[0.98] tracking-[-0.055em] text-white sm:text-5xl lg:text-[4.2rem]">
              Get found.
              <br />
              Get it moved.
              <br />
              <span className="bg-gradient-to-r from-cyan-200 via-cyan-400 to-sky-500 bg-clip-text text-transparent">Get it hauled.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Junk removal and cleanouts, moving labor, and local delivery across Metro Atlanta — plus Google Business Profile and Apple Maps setup for businesses nationwide.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/book?service=junk"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-[#061321] shadow-[0_10px_32px_rgba(34,211,238,0.2)] transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
            >
              Book junk removal <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="#services"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:border-cyan-300/50 hover:bg-cyan-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
            >
              Explore services
            </Link>
          </div>
          <div className="grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-sm font-extrabold text-white">2-hour minimum</p>
              <p className="text-xs text-slate-400">Junk removal jobs</p>
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">$50 deposit</p>
              <p className="text-xs text-slate-400">After quote approval</p>
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">Metro Atlanta</p>
              <p className="text-xs text-slate-400">Local service area</p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[620px]">
          <div className="absolute -inset-5 rounded-[2.5rem] bg-cyan-400/10 blur-3xl" aria-hidden />
          <div className="relative overflow-hidden rounded-[1.7rem] border border-cyan-200/20 bg-gradient-to-br from-[#102a43] via-[#0b1c30] to-[#07111f] p-3 shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-[10px] font-black uppercase tracking-[0.24em] text-cyan-200">S7 · Atlanta moves</span>
              <span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100">Train. Build. Move.</span>
            </div>
            <svg viewBox="0 0 720 520" role="img" aria-label="Illustration of an S7 moving truck in front of the Atlanta skyline" className="h-auto w-full">
              <defs>
                <linearGradient id="s7-sky" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#164767" />
                  <stop offset="58%" stopColor="#0c2942" />
                  <stop offset="100%" stopColor="#081626" />
                </linearGradient>
                <linearGradient id="s7-truck" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e7fbff" />
                  <stop offset="100%" stopColor="#8bbacb" />
                </linearGradient>
                <linearGradient id="s7-cyan" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
              <rect width="720" height="520" rx="22" fill="url(#s7-sky)" />
              <circle cx="550" cy="112" r="70" fill="#22d3ee" opacity=".12" />
              <circle cx="550" cy="112" r="45" fill="#67e8f9" opacity=".12" />
              <path d="M0 360 L720 360 L720 520 L0 520Z" fill="#07111f" />
              <path d="M0 398 Q180 375 360 405 T720 390 L720 520 L0 520Z" fill="#0b1d30" />
              <g fill="#163d58" stroke="#2a6a88" strokeWidth="2">
                <path d="M35 360V230H102V360Z" />
                <path d="M112 360V190H178V360Z" />
                <path d="M188 360V250H242V360Z" />
                <path d="M252 360V165H324V360Z" />
                <path d="M336 360V215H390V360Z" />
                <path d="M402 360V135H477V360Z" />
                <path d="M490 360V230H548V360Z" />
                <path d="M560 360V185H628V360Z" />
                <path d="M638 360V255H690V360Z" />
              </g>
              <g fill="#67e8f9" opacity=".55">
                {Array.from({length: 6}).map((_,i) => <rect key={i} x={48+i*11} y="250" width="4" height="7" rx="1" />)}
                {Array.from({length: 6}).map((_,i) => <rect key={i} x={126+i*10} y="211" width="4" height="7" rx="1" />)}
                {Array.from({length: 7}).map((_,i) => <rect key={i} x={267+i*9} y="186" width="4" height="7" rx="1" />)}
                {Array.from({length: 7}).map((_,i) => <rect key={i} x={417+i*9} y="157" width="4" height="7" rx="1" />)}
                {Array.from({length: 6}).map((_,i) => <rect key={i} x={575+i*9} y="207" width="4" height="7" rx="1" />)}
              </g>
              <path d="M0 425H720" stroke="#22d3ee" strokeOpacity=".25" strokeWidth="2" />
              <g transform="translate(92 278)">
                <ellipse cx="280" cy="160" rx="250" ry="23" fill="#020812" opacity=".55" />
                <path d="M55 35H355Q370 35 380 50L420 106H475Q492 106 500 123L518 161H36V56Q36 35 55 35Z" fill="url(#s7-truck)" stroke="#d7f5ff" strokeWidth="3" />
                <path d="M380 50L418 105H473Q486 105 492 119L502 141H380Z" fill="#1b4d69" stroke="#9deeff" strokeWidth="2" />
                <path d="M399 63L426 101H468L449 63Z" fill="#9be8f7" opacity=".8" />
                <path d="M48 48H360V145H48Z" fill="#f4fdff" opacity=".95" />
                <path d="M48 48H360V65H48Z" fill="url(#s7-cyan)" />
                <text x="202" y="111" textAnchor="middle" fill="#0a2034" fontSize="43" fontWeight="900" letterSpacing="4">S7</text>
                <text x="202" y="130" textAnchor="middle" fill="#17617d" fontSize="10" fontWeight="800" letterSpacing="3">MAPS &amp; MOVING</text>
                <rect x="59" y="147" width="438" height="14" rx="5" fill="#153b54" />
                <circle cx="130" cy="164" r="27" fill="#061321" stroke="#7dd3fc" strokeWidth="6" />
                <circle cx="130" cy="164" r="10" fill="#b9e7f4" />
                <circle cx="425" cy="164" r="27" fill="#061321" stroke="#7dd3fc" strokeWidth="6" />
                <circle cx="425" cy="164" r="10" fill="#b9e7f4" />
                <path d="M37 114H22V140H37" stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" />
                <path d="M502 132H516" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" />
              </g>
              <g fill="#d9f8ff" fontFamily="Arial, sans-serif">
                <text x="42" y="55" fontSize="12" fontWeight="700" letterSpacing="3" opacity=".8">SOUTH ATLANTA</text>
                <text x="42" y="77" fontSize="9" letterSpacing="2" opacity=".55">LOCAL SERVICE · NATIONWIDE MAPS</text>
              </g>
            </svg>
          </div>
          <div className="absolute -bottom-4 left-4 inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-[#071426]/95 px-4 py-3 shadow-xl backdrop-blur">
            <Truck className="h-5 w-5 text-cyan-300" aria-hidden />
            <span className="text-xs font-extrabold uppercase tracking-wide text-white">Get it moved. Get it hauled.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
