"use client";

import { useEffect, useRef } from "react";

const options = [30, 60, 90, 120, 144, 165, 240];
const colors = ["#52e5ff", "#e6a1ff"];

export default function FpsComparison() {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = panel.current;
    if (!root) return;
    const tracks = Array.from(root.querySelectorAll<HTMLElement>("[data-track]"));
    const rates = tracks.map(el => el.querySelector("select")!);
    const ships = tracks.map(el => el.querySelector<HTMLElement>("[data-ship]")!);
    const times = tracks.map(el => el.querySelector("output")!);
    const play = root.querySelector<HTMLButtonElement>("[data-play]")!;
    const slow = root.querySelector<HTMLButtonElement>("[data-slow]")!;
    const status = root.querySelector<HTMLElement>("[data-status]")!;
    const summary = root.querySelector<HTMLElement>("[data-summary]")!;
    let running = false, speed = 1, elapsed = 0, previous = 0;
    let id = 0, frames = 0, start = 0, measured = 0;
    let fps = rates.map(el => Number(el.value));

    function draw() {
      ships.forEach((ship, i) => {
        // Quantize the same simulation clock for each lane. One trip takes 1.5 s.
        const sample = Math.floor(elapsed * fps[i] / 1000) / fps[i];
        const progress = 1 - Math.abs(1 - (sample % 3) / 1.5);
        ship.style.transform = "translate3d(" + (100 * progress) + "%,0,0)";
      });
    }
    function describe() {
      fps = rates.map(el => Number(el.value));
      times.forEach((out, i) => { out.textContent = (1000 / fps[i]).toFixed(2) + " ms / frame"; });
      const low = Math.min(...fps), high = Math.max(...fps);
      summary.textContent = low === high ? "Same frame rate. Both ships move in sync." :
        high + " FPS updates " + Number((high / low).toFixed(2)) + "× as often as " + low + " FPS. Both ships travel at the same speed.";
      status.textContent = measured ? "Browser animation rate ≈ " + measured + " frames/s. " +
        (high * speed > measured * 1.03 ? (speed === 1 ? "Try ¼ speed to see more steps." : "Some steps may still be skipped.") : "This estimate can fluctuate.") :
        "Start to estimate the browser’s animation rate.";
      draw();
    }
    function tick(now: number) {
      if (!running) return;
      if (!previous) start = now;
      else { elapsed += (now - previous) * speed; frames++; }
      previous = now;
      if (now - start >= 1000) {
        measured = Math.round(frames * 1000 / (now - start));
        frames = 0; start = now; describe();
      } else draw();
      id = requestAnimationFrame(tick);
    }
    function toggle() {
      running = !running;
      play.textContent = running ? "Pause" : "Resume";
      cancelAnimationFrame(id);
      if (running) { previous = frames = 0; id = requestAnimationFrame(tick); }
    }
    function changeSpeed() {
      speed = speed === 1 ? 0.25 : 1;
      slow.setAttribute("aria-pressed", String(speed !== 1));
      describe();
    }
    function pauseHidden() { if (running && document.hidden) toggle(); }
    const observer = new IntersectionObserver(entries => {
      if (running && !entries[0].isIntersecting) toggle();
    });
    observer.observe(root);
    describe();
    play.addEventListener("click", toggle);
    slow.addEventListener("click", changeSpeed);
    rates.forEach(r => r.addEventListener("change", describe));
    document.addEventListener("visibilitychange", pauseHidden);
    return () => {
      running = false;
      cancelAnimationFrame(id);
      observer.disconnect();
      play.removeEventListener("click", toggle);
      slow.removeEventListener("click", changeSpeed);
      rates.forEach(r => r.removeEventListener("change", describe));
      document.removeEventListener("visibilitychange", pauseHidden);
    };
  }, []);

  return (
    <section ref={panel} aria-labelledby="fps-title" className="mx-5 mb-8 rounded-2xl border border-violet-400/30 bg-[#10132a] p-4 text-white sm:mx-9 sm:p-6 md:mx-12">
      <p className="text-xs font-bold tracking-[0.22em] text-cyan-300">JUDE GAMING TOOLS</p>
      <h2 id="fps-title" className="mt-2 text-2xl font-black sm:text-3xl">FPS comparison test</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">Choose two frame rates and press Start. Watch each ship pass the vertical markers. Look for smaller jumps at higher FPS.</p>
      <div className="my-5 space-y-4">
        {[60,120].map((rate,i) => (
          <div key={i} data-track="" style={{color:colors[i]}}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 font-bold">
                {i === 0 ? "A" : "B"}
                <select defaultValue={rate} aria-label={"Frame rate for lane " + (i === 0 ? "A" : "B")} className="min-h-11 rounded-lg border border-white/20 bg-[#080b1b] px-2 text-base">
                  {options.map(n => <option key={n} value={n}>{n} FPS</option>)}
                </select>
              </label>
              <output className="text-sm font-semibold tabular-nums">{(1000/rate).toFixed(2)} ms / frame</output>
            </div>
            <div aria-hidden="true" className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#060918] py-3 pl-1 pr-12" style={{backgroundImage:"repeating-linear-gradient(90deg,#899aff26 0 1px,transparent 1px 5%),linear-gradient(transparent 49%,#bccaff33 50%,transparent 51%)"}}>
              <div data-ship="" className="w-full">
                <svg width="44" height="32" viewBox="0 0 44 32" style={{filter:"drop-shadow(0 0 7px currentColor)"}}>
                  <path fill="currentColor" d="M1 16 13 3h18l12 13-12 13H13Z"/>
                  <path fill="#15172e" d="m6 16 10-9h12l10 9-10 9H16Z"/>
                  <path fill="white" d="m13 16 8-6h3l7 6-7 6h-3Z"/>
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-sm font-bold">
        <button type="button" data-play="" className="min-h-11 min-w-24 rounded-xl bg-cyan-300 px-5 text-slate-950 hover:bg-cyan-200">Start</button>
        <button type="button" data-slow="" aria-pressed="false" className="min-h-11 rounded-xl border border-violet-400/60 px-4 aria-pressed:bg-violet-700">¼ speed</button>
      </div>
      <p data-summary="" aria-live="polite" className="mt-4 text-sm font-semibold leading-6">120 FPS updates 2× as often as 60 FPS. Both ships travel at the same speed.</p>
      <p data-status="" className="mt-1 text-sm text-cyan-200">Start to estimate the browser’s animation rate.</p>
      <p className="mt-4 border-t border-white/10 pt-3 text-sm leading-6 text-slate-300">This simulation does not measure game performance or monitor refresh rate. A 60 Hz display cannot show 120 distinct frames each second. At ¼ speed, the 60 and 120 FPS tracks show 15 and 30 steps per second.</p>
    </section>
  );
}
