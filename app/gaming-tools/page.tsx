import type { Metadata } from "next";
import Link from "next/link";
import { ClickTest, ReactionTest, Calculator } from "./Tools";

const title = "Click Speed & Reaction Tests, DPI and Sensitivity Tools | JUDE Play";
const description = "Measure clicks per second and reaction time, convert mouse sensitivity between games, calculate eDPI and compare frame rates in your browser.";
const url = "https://www.jude-play.com/gaming-tools";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", siteName: "JUDE Play" },
  twitter: { card: "summary", title, description },
};

const box = "scroll-mt-24 rounded-3xl border border-white/10 bg-[#101427] p-4 shadow-xl sm:p-8";
const heading = "text-2xl font-black tracking-tight sm:text-3xl";
const intro = "mb-6 mt-3 max-w-2xl text-base leading-7 text-slate-300";
const note = "mt-5 text-sm leading-6 text-slate-400 [&_a]:text-cyan-300 [&_a]:underline";
const fps = "/blog/120-fps-vs-60-fps-gaming-explained#fps-test";

export default function GamingTools() {
  return (
    <main className="min-h-screen bg-[#080b18] px-3 pb-20 pt-9 text-white sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#281550] via-[#141531] to-[#063547] p-6 sm:p-10">
          <svg aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 w-64 opacity-25" viewBox="0 0 240 240" fill="none" stroke="#67e8f9">
            {[35,60,85,110].map(r=><circle key={r} cx="120" cy="120" r={r}/>)}
            <path strokeWidth="4" d="M5 120h70l14-27 22 64 19-91 16 54h90"/>
          </svg>
          <div className="relative">
            <Link href="/" className="text-xs font-bold tracking-[0.24em] text-cyan-200">JUDE PLAY</Link>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">Gaming Tools</h1>
            <p className="mt-4 max-w-lg leading-7 text-slate-200">Test your reflexes or match your mouse settings across games. No account required. Personal bests stay in this browser when storage is available.</p>
            <nav aria-label="Jump to a gaming tool" className="mt-6 flex flex-wrap gap-2">
              {[["#click-speed","Click speed"],["#reaction","Reaction time"],["#sensitivity","Sensitivity"],["#dpi","DPI calculator"],[fps,"FPS comparison ↗"]].map(([href,label])=>
                <Link key={href} href={href} className="rounded-full border border-white/20 bg-black/20 px-4 py-3 text-sm font-semibold hover:border-cyan-300 hover:text-cyan-200">{label}</Link>)}
            </nav>
          </div>
        </header>
        <section className={box} id="click-speed">
          <h2 className={heading}>Click speed test</h2>
          <p className={intro}>Pick a duration, then click or tap the target as many times as you can. Your score is the number of clicks divided by the number of seconds.</p>
          <ClickTest/>
          <p className={note}>Try five seconds for a short burst, then ten for consistency. Compare runs of the same length with the same input device. Switching tabs cancels an active attempt.</p>
        </section>
        <section className={box} id="reaction">
          <h2 className={heading}>Reaction time test</h2>
          <p className={intro}>Start each round and wait until the target turns green and says GO! Tap once as soon as it changes. Early taps restart that round without a penalty.</p>
          <ReactionTest/>
          <p className={note}>Lower times are faster. The average covers five valid attempts. Display, input and browser delays affect these results. For a different timing challenge, try <Link href="/game/lahza">LAHZA</Link> or <Link href="/game/dont-tap">DON’T TAP!</Link>.</p>
        </section>
        <section className={box} id="sensitivity">
          <h2 className={heading}>Mouse sensitivity converter</h2>
          <p className={intro}>Find the setting that keeps the same physical mouse travel for a 360° turn. If you are keeping the same mouse DPI, use that value in both DPI fields.</p>
          <Calculator/>
          <p className={note}>This assumes default horizontal rotation, linear mouse input and no acceleration. It applies to hip fire. Zoom, field of view and game rounding may change how it feels. Check a full turn in a practice area before playing.</p>
        </section>
        <section className={box} id="dpi">
          <h2 className={heading}>DPI &amp; eDPI calculator</h2>
          <p className={intro}>Changing your mouse DPI within one game? Enter the settings from your mouse software and game to keep the same turning speed. This tool does not detect hardware DPI.</p>
          <Calculator dpiOnly/>
          <p className={note}>Effective DPI equals mouse DPI multiplied by in-game sensitivity. For example, 800 DPI at 1.0 matches 1600 DPI at 0.5 in the same game. Across different games, use the sensitivity converter above.</p>
        </section>
        <section className={box}>
          <h2 className={heading}>FPS comparison test</h2>
          <p className={intro}>Compare two moving targets at 30 to 240 FPS. Use quarter speed to see the difference between 60 and 120 FPS on a 60 Hz screen.</p>
          <Link href={fps} className="inline-block rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200">Open FPS comparison →</Link>
        </section>
      </div>
    </main>
  );
}
