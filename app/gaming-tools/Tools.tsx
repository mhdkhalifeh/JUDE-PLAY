"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

const button = "min-h-11 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-bold hover:bg-white/10 focus-visible:outline-cyan-300";
const input = "mt-2 block min-h-12 w-full min-w-0 rounded-xl border border-white/15 bg-[#090e20] px-3 text-base text-white focus:border-cyan-300";

function Pad({ hit, children, color }: {hit: () => void; children: ReactNode; color: string}) {
  return <button type="button" onPointerDown={e => {
    if (e.button === 0 && e.isPrimary) hit();
  }} onClick={e => { if (e.detail === 0) hit(); }}
    onKeyDown={e => { if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault(); }}
    className={"relative grid min-h-48 w-full touch-manipulation select-none place-content-center overflow-hidden rounded-2xl border p-5 text-center transition-transform active:scale-[.995] focus-visible:outline-white " + color}>
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30" style={{background:"repeating-radial-gradient(circle at center, transparent 0 34px, currentColor 35px, transparent 36px)"}}/>
    <span className="relative grid gap-2 rounded-2xl bg-[#090d20]/90 px-6 py-4 text-white">{children}</span>
  </button>;
}

function useInterrupt(reset: () => void) {
  useEffect(() => {
    const hide = () => { if (document.hidden) reset(); };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [reset]);
}

function readBest(key: string) {
  try {
    const n = Number(localStorage.getItem(key));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch { return 0; }
}
function saveBest(key: string, n: number) {
  try { localStorage.setItem(key, String(n)); } catch { /* Optional storage. */ }
}

export function ClickTest() {
  const [seconds, setSeconds] = useState(5);
  const [phase, setPhase] = useState("idle");
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(5);
  const [best, setBest] = useState(0);
  const key = "jude.cps." + seconds;
  const run = useRef({end:0, count:0, timer:0});
  useEffect(() => { setBest(readBest(key)); }, [key]);
  useEffect(() => { const r=run.current; return () => clearInterval(r.timer); }, []);
  function reset(duration = seconds) {
    clearInterval(run.current.timer);
    run.current.end = 0;
    setPhase("idle"); setCount(0); setLeft(duration); setSeconds(duration);
  }
  useInterrupt(() => { if (run.current.end) reset(); });
  function tick() {
    const r = run.current;
    if (!r.end) return;
    const remaining = Math.max(0, r.end - performance.now());
    setLeft(Math.ceil(remaining / 100) / 10);
    if (remaining > 0) return;
    clearInterval(r.timer); r.end = 0; setPhase("done");
    const score = r.count / seconds;
    if (score > best) { setBest(score); saveBest(key, score); }
  }
  function hit() {
    const r = run.current;
    if (phase === "done") return;
    const now = performance.now();
    if (r.end && now >= r.end) { tick(); return; }
    if (!r.end) {
      r.count = 0; r.end = now + seconds * 1000;
      r.timer = window.setInterval(tick, 50); setPhase("active");
    }
    setCount(++r.count);
  }
  const done = phase === "done";
  return <>
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {[1,5,10,30].map(n => <button key={n} type="button" disabled={phase==="active"} aria-pressed={n===seconds}
        onClick={()=>reset(n)} className={button+" aria-pressed:border-cyan-300 aria-pressed:text-cyan-200 disabled:opacity-60"}>{n}s</button>)}
      <span className="ml-auto text-sm tabular-nums text-cyan-200">{left.toFixed(1)} s left</span>
    </div>
    <Pad hit={hit} color="border-cyan-300/40 bg-gradient-to-br from-cyan-950 via-blue-950 to-[#101427] text-cyan-300">
      <span className="text-3xl font-black tabular-nums">{done ? (count/seconds).toFixed(2)+" CPS" : phase==="active" ? count : "Click to start"}</span>
      <span className="text-sm">{done ? count+" clicks in "+seconds+" s" : phase==="active" ? "Keep clicking" : "The first click counts"}</span>
    </Pad>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p role="status" className="text-sm text-slate-300">{done ? "Result: "+(count/seconds).toFixed(2)+" CPS · " : ""}Best ({seconds}s): {best ? best.toFixed(2)+" CPS" : "—"}</p>
      <button type="button" className={button} onClick={()=>reset()}>{done?"Try again":"Reset"}</button>
    </div>
  </>;
}

export function ReactionTest() {
  const [phase,setPhase] = useState("idle");
  const [scores,setScores] = useState<number[]>([]);
  const [best,setBest] = useState(0);
  const key = "jude.reaction.five";
  const clock = useRef({timer:0, frame:0, ready:0, waiting:false});
  useEffect(()=>{ setBest(readBest(key)); const c=clock.current;
    return ()=>{ clearTimeout(c.timer); cancelAnimationFrame(c.frame); };
  },[]);
  function stop() {
    const c = clock.current;
    clearTimeout(c.timer); cancelAnimationFrame(c.frame); c.waiting=false; c.ready=0;
  }
  useInterrupt(()=>{ if (clock.current.waiting) {stop();setPhase("idle");} });
  function hit(){
    const c = clock.current;
    if (phase==="done") return;
    if (!c.waiting) {
      c.waiting=true; setPhase("wait");
      c.timer=window.setTimeout(()=>{
        c.frame=requestAnimationFrame(()=>{
          c.ready=performance.now();setPhase("go");
        });
      },1500+Math.random()*3000);
      return;
    }
    const ms = Math.round(performance.now()-c.ready);
    const early = !c.ready || phase!=="go";
    stop();
    if (early) { setPhase("early");return; }
    const next=[...scores,ms];setScores(next);
    if (next.length===5) {
      const average=Math.round(next.reduce((a,b)=>a+b,0)/5);
      if (!best || average<best) {setBest(average);saveBest(key,average);}
      setPhase("done");
    } else setPhase("recorded");
  }
  const avg=scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
  const done=phase==="done";
  return <>
    <div className="mb-4 flex flex-wrap justify-between gap-2 text-sm text-slate-300">
      <span>{scores.length} of 5 complete</span><span>Best average: {best ? best+" ms":"—"}</span>
    </div>
    <Pad hit={hit} color={phase==="go"?"border-emerald-200 bg-emerald-400 text-emerald-950":phase==="wait"?"border-amber-400/50 bg-amber-950 text-amber-300":"border-violet-400/50 bg-violet-950 text-violet-300"}>
      <span role="status" className="text-3xl font-black">{phase==="wait"?"Wait…":phase==="go"?"GO!":phase==="early"?"Too soon":done?avg+" ms":phase==="recorded"?scores[scores.length-1]+" ms":"Start round"}</span>
      <span>{phase==="go"?"Tap now":phase==="wait"?"Watch for GO!":done?"Five-round average":phase==="early"?"Tap to retry this round":phase==="recorded"?"Tap for the next round":"Wait for green, then tap"}</span>
    </Pad>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <ol className="flex flex-wrap gap-2 text-sm tabular-nums text-slate-300">{[0,1,2,3,4].map(i=><li className="rounded-lg bg-white/5 px-2 py-2" key={i}>{scores[i]===undefined?"—":scores[i]+" ms"}</li>)}</ol>
      <button type="button" className={button} onClick={()=>{stop();setScores([]);setPhase("idle");}}>{done?"Try again":"Reset"}</button>
    </div>
  </>;
}

const games = ["Counter-Strike 2","VALORANT","Apex Legends","Overwatch 2"];
const yaw = [0.022,0.07,0.022,0.0066];
function Field({label,value,change}:{label:string;value:string;change:(s:string)=>void}) {
  return <label className="min-w-0 text-sm text-slate-300">{label}<input type="number" min="0" step="any" inputMode="decimal" className={input} value={value} onChange={e=>change(e.target.value)}/></label>;
}
function Game({label,index,change}:{label:string;index:number;change:(n:number)=>void}){
  return <label className="min-w-0 text-sm text-slate-300">{label}<select className={input} value={index} onChange={e=>change(Number(e.target.value))}>{games.map((g,i)=><option value={i} key={g}>{g}</option>)}</select></label>;
}
function fmt(n:number) { return n<0.0001 || n>=1e7 ? n.toExponential(3) : String(Number(n.toFixed(5))); }

export function Calculator({dpiOnly=false}:{dpiOnly?:boolean}){
  const [from,setFrom]=useState(0),[to,setTo]=useState(1);
  const [sens,setSens]=useState("1"),[before,setBefore]=useState("800"),[after,setAfter]=useState(dpiOnly?"1600":"800");
  const edpi=Number(before)*Number(sens);
  const target=edpi/Number(after)*(dpiOnly?1:yaw[from]/yaw[to]);
  const cm=914.4/(edpi*yaw[from]);
  const valid=[Number(before),Number(sens),Number(after),edpi,target,cm].every(n=>Number.isFinite(n)&&n>0);
  return <>
    {!dpiOnly && <div className="mb-4 grid gap-4 sm:grid-cols-2">
      <Game label="From game" index={from} change={setFrom}/><Game label="To game" index={to} change={setTo}/>
    </div>}
    <div className="grid gap-4 sm:grid-cols-3">
      <Field label="Current DPI" value={before} change={setBefore}/>
      <Field label="Current sensitivity" value={sens} change={setSens}/>
      <Field label="New DPI" value={after} change={setAfter}/>
    </div>
    <div className="mt-5 rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-5" aria-live="polite">
      {valid ? <>
        <p className="text-sm text-cyan-200">{dpiOnly?"New in-game sensitivity":games[to]+" sensitivity"}</p>
        <p className="my-2 break-all text-4xl font-black tabular-nums">{fmt(target)}</p>
        <p className="text-sm text-slate-300">{dpiOnly?"Effective DPI: "+fmt(edpi):"Distance per full turn: "+fmt(cm)+" cm"}</p>
      </> : <p>Enter positive numbers in all three fields.</p>}
    </div>
    {!dpiOnly && <p className="mt-4 text-sm text-slate-400">Default yaw in degrees per count at sensitivity 1: {games[from]} ({yaw[from]}) → {games[to]} ({yaw[to]}).</p>}
  </>;
}
