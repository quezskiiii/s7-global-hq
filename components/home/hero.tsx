import Link from "next/link";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-cyan-200/15 bg-[#071426] shadow-[0_28px_90px_rgba(0,0,0,0.32)]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(34,211,238,0.16),transparent_32%),radial-gradient(circle_at_85%_80%,rgba(14,165,233,0.18),transparent_34%)]" />
      <div className="relative grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.04fr_.96fr] lg:items-center lg:px-14 lg:py-16">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/10 px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-100">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.9)]" />
            S7 Maps &amp; Moving · Atlanta, Georgia
          </div>
          <h1 className="font-display text-4xl font-black leading-[1.02] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
            Get found.
            <br />
            Get it moved.
            <br />
            <span className="bg-gradient-to-r from-cyan-200 via-cyan-300 to-sky-400 bg-clip-text text-transparent">Get it hauled.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Junk removal and cleanouts, moving labor, and local delivery across Metro Atlanta — plus business map setup nationwide.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/book?service=junk" className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-cyan-300 px-6 py-3.5 text-sm font-black text-[#061321] shadow-[0_10px_30px_rgba(34,211,238,0.2)] transition hover:-translate-y-0.5 hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">
              Book junk removal
              <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4" fill="none"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
            <Link href="#services" className="inline-flex min-h-13 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white transition hover:border-cyan-200/40 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">
              Explore S7 services
            </Link>
          </div>
          <div className="mt-9 grid max-w-lg grid-cols-3 gap-3 border-t border-white/10 pt-6">
            <div><p className="font-display text-xl font-black text-white">2 hr</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Junk minimum</p></div>
            <div><p className="font-display text-xl font-black text-white">$50</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Booking deposit</p></div>
            <div><p className="font-display text-xl font-black text-white">Metro</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Atlanta service</p></div>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -inset-8 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="relative overflow-hidden rounded-[1.6rem] border border-cyan-100/15 bg-gradient-to-br from-[#12334d] via-[#0b2034] to-[#071426] p-3 shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-100/80">Local service · Nationwide maps</span>
              <span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-2.5 py-1 text-[9px] font-bold text-cyan-100">S7 / ATL</span>
            </div>
            <svg role="img" aria-label="Illustration of an S7 moving truck in front of an Atlanta-inspired skyline" viewBox="0 0 680 470" className="h-auto w-full">
              <defs>
                <linearGradient id="s7-sky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#164565" /><stop offset="1" stopColor="#081827" /></linearGradient>
                <linearGradient id="s7-truck" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b9f5ff" /><stop offset="1" stopColor="#36b7d9" /></linearGradient>
                <linearGradient id="s7-road" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#142b40" /><stop offset="1" stopColor="#07111f" /></linearGradient>
              </defs>
              <rect x="1" y="1" width="678" height="468" rx="22" fill="url(#s7-sky)" />
              <circle cx="526" cy="100" r="48" fill="#7deaff" opacity=".12" />
              <circle cx="526" cy="100" r="27" fill="#a5f3fc" opacity=".18" />
              <g fill="#0a1b2c" stroke="#3b9fc2" strokeOpacity=".45" strokeWidth="2">
                <path d="M30 336V205h55v131M94 336V154h68v182M172 336V225h52v111M235 336V116h73v220M320 336V190h53v146M387 336V142h68v194M468 336V214h48v122M526 336V174h72v162M608 336V228h42v108" />
              </g>
              <g fill="#77dff5" opacity=".55">
                <path d="M109 174h8v12h-8zm20 0h8v12h-8zm0 25h8v12h-8zm-20 0h8v12h-8zM252 137h9v13h-9zm25 0h9v13h-9zm-25 28h9v13h-9zm25 28h9v13h-9zM404 163h8v13h-8zm23 0h8v13h-8zm0 26h8v13h-8zM548 195h8v13h-8zm25 0h8v13h-8z" />
              </g>
              <path d="M0 336h680v134H0z" fill="url(#s7-road)" />
              <path d="M0 373h680" stroke="#3b7b9d" strokeWidth="2" strokeOpacity=".5" />
              <path d="M50 420h120m65 0h120m65 0h120m65 0h55" stroke="#8be9ff" strokeWidth="4" strokeDasharray="28 24" strokeOpacity=".5" />
              <g transform="translate(92 245)">
                <path d="M10 42h335c18 0 31 13 31 31v68H0V61c0-11 5-19 10-19z" fill="url(#s7-truck)" />
                <path d="M345 64h85c12 0 23 8 28 19l26 58H345z" fill="#65cde5" />
                <path d="M374 78h50c7 0 12 4 15 10l17 37h-82z" fill="#0b2438" />
                <path d="M16 42h329v100H16z" fill="#e2fbff" opacity=".13" />
                <path d="M24 54h300v78H24z" fill="#0c2438" opacity=".2" />
                <text x="174" y="105" textAnchor="middle" fill="#092035" fontSize="43" fontWeight="900" letterSpacing="3">S7</text>
                <text x="174" y="124" textAnchor="middle" fill="#12364b" fontSize="10" fontWeight="800" letterSpacing="3">MAPS &amp; MOVING</text>
                <circle cx="91" cy="145" r="28" fill="#061321" stroke="#70dff5" strokeWidth="5" />
                <circle cx="91" cy="145" r="10" fill="#8be9ff" />
                <circle cx="392" cy="145" r="28" fill="#061321" stroke="#70dff5" strokeWidth="5" />
                <circle cx="392" cy="145" r="10" fill="#8be9ff" />
                <path d="M4 141h470" stroke="#d2faff" strokeOpacity=".35" strokeWidth="4" />
              </g>
              <text x="32" y="38" fill="#c8f7ff" fontSize="10" fontWeight="800" letterSpacing="2.5">TRAIN. BUILD. MOVE.</text>
            </svg>
            <div className="grid grid-cols-3 gap-2 p-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">01 / Haul</p><p className="mt-1 text-xs font-extrabold text-white">Cleanouts</p></div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">02 / Move</p><p className="mt-1 text-xs font-extrabold text-white">Labor help</p></div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">03 / Found</p><p className="mt-1 text-xs font-extrabold text-white">Maps setup</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
