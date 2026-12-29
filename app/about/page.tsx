import Link from "next/link";

export const metadata = {
  title: "About JUDE Play",
  description:
    "Meet JUDE Game Studio and explore the logic puzzles, timing challenges and arcade games we make for the browser.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#070914] text-white">
      <div className="mx-auto max-w-5xl px-8 py-12">
        <p className="font-bold uppercase tracking-[0.3em] text-fuchsia-400">
          ABOUT JUDE PLAY
        </p>

        <h1 className="mt-4 text-5xl font-black">
          About JUDE Play
        </h1>

        <p className="mt-6 leading-8 text-slate-300">
          JUDE Play is the home of JUDE Game Studio on the web. We build games you can
          play in a browser and write guides to help you get more out of each session.
          You can start a game without creating an account or installing an app.
        </p>
        <section className="mt-12 rounded-3xl border border-white/10 bg-slate-950 p-8">
          <h2 className="text-3xl font-black">What we make</h2>
          <div className="mt-6 space-y-5 leading-8 text-slate-300 [&_a]:text-fuchsia-300 [&_a]:underline">
            <p>In <Link href="/game/lahza">LAHZA</Link>, try to stop a timer at a target.
              Hide the clock on your next attempt and see how well you can judge time without watching the digits.</p>
            <p>In <Link href="/game/judoku">JUDOKU</Link>, each child needs a separate row,
              column and colored region. Even diagonal neighbors are too close. Start with a small region
              and mark the squares you can rule out before placing anyone.</p>
            <p>For a test of precision, try <Link href="/game/arrow-master-bullseye-quest">Arrow Master</Link>.
              Watch a moving target change direction before you release your first arrow.</p>
            <p><Link href="/jude-originals">Explore JUDE Originals</Link> or browse our <Link href="/categories">game categories</Link>.</p>
          </div>
        </section>
        <section className="mt-12 rounded-3xl border border-white/10 bg-slate-950 p-8">
          <h2 className="text-3xl font-black">Help with a game</h2>
          <p className="mt-6 leading-8 text-slate-300">Each game page includes controls and tips.
            Our <Link className="text-fuchsia-300 underline" href="/blog">guides</Link> also cover
            topics like local saves, multiplayer setup and choosing a device.</p>
          <p className="mt-6 leading-8 text-slate-300">If a game stalls or a guide needs a correction,
            <Link className="text-fuchsia-300 underline" href="/contact"> contact us</Link> with the page link,
            your device and browser, and what happened. Please leave out passwords and account details.</p>
        </section>
      </div>
    </main>
  );
}
