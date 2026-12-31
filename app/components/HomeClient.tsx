"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight, ChevronRight, Clock3, Flame, Gamepad2,
  Grid2X2, Heart, Menu, Sparkles, X, Zap,
} from "lucide-react";
import { supabase } from "@/app/lib/supabase";
import LatestArticles from "@/app/blog/LatestArticles";

const SPACE_SHOOTER_IMAGE = "/images/jude-space-shooter.webp";

type Game = {
  id: string;
  slug: string;
  title: string;
  image?: string | null;
  category?: string | null;
  meta?: string | null;
  description?: string | null;
  plays?: number | null;
  created_at?: string | null;
};
type Rating = { average: number; count: number };

type Props = { initialGames: Game[] };

function shortNumber(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export default function HomeClient({ initialGames }: Props) {
  const games = initialGames;
  const shooter = games.find(game => game.slug === "jude-space-shooter");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Game[]>([]);
  const [ratingStats, setRatingStats] = useState<Record<string, Rating>>({});
  const [ratingsReady, setRatingsReady] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 30;

  useEffect(() => {
    let active = true;
    async function loadPersonal() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active || !user) return;
      const [favsResult, recentsResult] = await Promise.all([
        supabase.from("favorites").select("game_slug").eq("user_id", user.id),
        supabase.from("recently_played").select("game_slug")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(16),
      ]);
      if (!active) return;
      setFavorites((favsResult.data || []).map((item) => item.game_slug));
      const slugs = (recentsResult.data || []).map((item) => item.game_slug);
      const bySlug = new Map(games.map((game) => [game.slug, game]));
      setRecentlyPlayed(slugs.map((slug) => bySlug.get(slug)).filter((g): g is Game => Boolean(g)));
    }
    void loadPersonal();
    return () => { active = false; };
  }, [games]);

  useEffect(() => {
    let active = true;
    async function loadRatings() {
      const { data, error } = await supabase.rpc("get_all_game_rating_stats");
      if (!active) return;
      if (error) {
        console.error("Ratings could not be loaded:", error.message);
      } else {
        const entries: Record<string, Rating> = {};
        for (const item of data || []) {
          entries[item.game_id] = {
            average: Number(item.average_rating),
            count: Number(item.total_ratings),
          };
        }
        setRatingStats(entries);
      }
      setRatingsReady(true);
    }
    void loadRatings();
    return () => { active = false; };
  }, []);

  async function toggleFavorite(slug: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("Please log in to save your favorite games.");
      return;
    }
    const wasFavorite = favorites.includes(slug);
    const result = wasFavorite
      ? await supabase.from("favorites").delete().eq("user_id", user.id).eq("game_slug", slug)
      : await supabase.from("favorites").insert({ user_id: user.id, game_slug: slug });
    if (result.error) {
      alert("Unable to save favorite: " + result.error.message);
      return;
    }
    setFavorites((prev) => wasFavorite ? prev.filter((value) => value !== slug) : [...prev, slug]);
  }

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    games.forEach((game) => {
      if (game.category) counts.set(game.category, (counts.get(game.category) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [games]);

  const popular = useMemo(() => [...games].sort((a, b) => Number(b.plays || 0) - Number(a.plays || 0)), [games]);
  const latest = games; // app/page.tsx already sorts by created_at descending
  const lahza = games.find((game) => /lahza|لحظة/i.test(`${game.slug} ${game.title}`));
  const judoku = games.find((game) => game.slug === "judoku");
  // On a small catalogue, do not repeat the same games across several shelves.
  const compactCatalogue = games.length <= 6;
  const originalGames = [judoku, lahza].filter((game): game is Game => Boolean(game));
  const showcaseGames = [...originalGames, ...games.filter((game) => game !== shooter && !originalGames.some((g) => g.id === game.id))].slice(0, 6);
  const topPicks = popular.slice(0, 10);
  const featured = popular.slice(10, 26);
  const filtered = useMemo(() => games.filter((game) => {
    const matchesCategory = category === "All" || game.category === category;
    if (!matchesCategory) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${game.title} ${game.category || ""} ${game.meta || ""} ${game.description || ""}`.toLowerCase().includes(q);
  }), [games, category, query]);
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageGames = filtered.slice((page - 1) * pageSize, page * pageSize);

  function pickCategory(value: string) {
    setCategory(value);
    setQuery("");
    setPage(1);
    setMenuOpen(false);
    window.setTimeout(() => document.getElementById("game-library")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }
  function scrollToLibrary() {
    document.getElementById("game-library")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function RatingLabel({ game }: { game: Game }) {
    const stats = ratingStats[game.id];
    return <span className="text-[11px] font-bold text-amber-300">
      {!ratingsReady ? "☆ ..." : stats?.count > 0 ? `★ ${stats.average.toFixed(1)} (${stats.count})` : "☆ Not Rated"}
    </span>;
  }

  function FavoriteControl({ game }: { game: Game }) {
    const selected = favorites.includes(game.slug);
    return <button
      type="button"
      title={selected ? "Remove favorite" : "Add to favorites"}
      aria-label={selected ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
      aria-pressed={selected}
      onClick={() => void toggleFavorite(game.slug)}
      className={`absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 backdrop-blur-md transition hover:scale-110 ${selected ? "bg-fuchsia-600 text-white" : "bg-black/55 text-white hover:bg-fuchsia-600"}`}
    >
      <Heart size={15} fill={selected ? "currentColor" : "none"}/>
    </button>;
  }

  function GameTile({ game, large = false, showDetails = false }: { game: Game; large?: boolean; showDetails?: boolean }) {
    return <div className="group relative min-w-0">
      <Link
        href={`/game/${game.slug}`}
        title={game.title}
        className={`relative block overflow-hidden rounded-2xl border border-white/[0.09] bg-[#171b2b] transition duration-200 hover:-translate-y-0.5 hover:border-fuchsia-400/60 hover:shadow-[0_12px_32px_rgba(0,0,0,.4)] ${large ? "aspect-[16/10]" : "aspect-[16/10]"}`}
      >
        {game.image ? <img src={game.image} alt={game.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.055]"/> : <div className="flex h-full items-center justify-center text-slate-500"><Gamepad2 size={34}/></div>}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent px-3 pb-3 pt-10 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="line-clamp-2 text-xs font-extrabold text-white">{game.title}</span>
        </span>
      </Link>
      <FavoriteControl game={game}/>
      {showDetails && <div className="px-1 pt-2">
        <Link href={`/game/${game.slug}`} className="block truncate text-[12px] font-bold text-white hover:text-fuchsia-300">{game.title}</Link>
        <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-slate-400">
          <span className="truncate">{game.category || "Arcade"}</span>
          <span className="shrink-0 text-fuchsia-300">▶ {shortNumber(Number(game.plays || 0))}</span>
        </div>
        <div className="mt-1"><RatingLabel game={game}/></div>
      </div>}
    </div>;
  }

  function RowSection({ title, subtitle, items, href, icon }: { title: string; subtitle?: string; items: Game[]; href?: string; icon?: React.ReactNode }) {
    if (!items.length) return null;
    return <section className="mb-8 min-w-0">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-white sm:text-xl">{icon}{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {href && <Link href={href} className="flex shrink-0 items-center gap-1 text-xs font-bold text-violet-300 hover:text-white">View all <ChevronRight size={15}/></Link>}
      </div>
      <div className="flex snap-x gap-3 overflow-x-auto pb-3 [scrollbar-width:thin] [scrollbar-color:#41415e_transparent]">
        {items.map((game) => <div key={game.id} className="w-[178px] shrink-0 snap-start sm:w-[205px] lg:w-[218px]"><GameTile game={game}/></div>)}
      </div>
    </section>;
  }

  return <main className="min-h-screen bg-[#0d0e16] text-white">
    {/* This sidebar is scoped to Home: the existing site navbar stays unchanged. */}
    <div className="mx-auto flex max-w-[1920px]">
      <aside className={`fixed bottom-0 left-0 top-[68px] z-40 w-[216px] overflow-y-auto border-r border-white/[0.08] bg-[#14151e] px-3 pb-8 pt-4 transition-transform lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px)] lg:shrink-0 lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-5 flex items-center justify-between px-2 lg:hidden"><strong>Explore</strong><button aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={20}/></button></div>
        <nav aria-label="Home game navigation" className="space-y-1">
          <button onClick={() => { setCategory("All"); setQuery(""); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex w-full items-center gap-3 rounded-xl bg-white/[0.08] px-3 py-2.5 text-left text-sm font-bold"><Gamepad2 size={17} className="text-lime-400"/> Home</button>
          {recentlyPlayed.length > 0 && <button onClick={() => { setMenuOpen(false); document.getElementById("continue-playing")?.scrollIntoView({ behavior: "smooth" }); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-200 hover:bg-white/[0.06]"><Clock3 size={17} className="text-violet-400"/> Recently played</button>}
          <Link href="/new-games" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 hover:bg-white/[0.06]"><Sparkles size={17} className="text-violet-400"/> New games</Link>
          <Link href="/top-games" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 hover:bg-white/[0.06]"><Flame size={17} className="text-violet-400"/> Popular games</Link>
          <button onClick={() => { setMenuOpen(false); document.getElementById("jude-originals")?.scrollIntoView({ behavior: "smooth" }); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-200 hover:bg-white/[0.06]"><Zap size={17} className="text-violet-400"/> JUDE Originals</button>
          <Link href="/favorites" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 hover:bg-white/[0.06]"><Heart size={17} className="text-violet-400"/> My favorites</Link>
          <Link href="/categories" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 hover:bg-white/[0.06]"><Grid2X2 size={17} className="text-violet-400"/> All categories</Link>
        </nav>
        <div className="my-5 h-px bg-white/10"/>
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.15em] text-slate-500">Categories</p>
        <nav aria-label="Game categories" className="space-y-0.5">
          {categories.map((name) => <button key={name} onClick={() => pickCategory(name)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition ${category === name ? "bg-violet-500/20 text-fuchsia-200" : "text-slate-300 hover:bg-white/[0.06] hover:text-white"}`}><span className="text-violet-400">✦</span><span className="truncate">{name}</span></button>)}
        </nav>
      </aside>
      {menuOpen && <button className="fixed inset-0 z-30 bg-black/70 lg:hidden" aria-label="Close sidebar" onClick={() => setMenuOpen(false)}/>}

      <div className="min-w-0 flex-1">
        {/* Mobile sidebar toggle; main search lives in Navbar */}
        <div className="border-b border-white/[0.07] bg-[#11121c] px-4 py-2 lg:hidden">
          <button
            type="button"
            aria-label="Open game categories"
            onClick={() => setMenuOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm font-bold text-violet-200"
          >
            <Menu size={18} /> Browse categories
          </button>
        </div>

        <div className="min-w-0 px-4 pb-16 pt-5 sm:px-6 lg:px-7">
          {!query.trim() && category === "All" && <>
            <section className="mb-9 overflow-hidden rounded-[26px] border border-white/10 bg-[#14182b] shadow-[0_16px_55px_rgba(0,0,0,.22)]" aria-label="Welcome to JUDE PLAY">
              <div className={shooter ? "grid items-stretch md:grid-cols-[1fr_1.06fr]" : "grid items-stretch"}>
                <div className="relative z-10 flex flex-col items-start justify-center gap-4 p-6 sm:p-9 lg:p-11">
                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300"><Zap size={13}/> JUDE GAME STUDIO</span>
                  <h1 className="max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-4xl xl:text-5xl">Great games. <span className="text-violet-400">Just one click away.</span></h1>
                  <p className="max-w-lg text-sm leading-7 text-slate-300 sm:text-base">Play free original browser games, challenge yourself, and discover fresh gaming guides — all in one place. No downloads required.</p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button onClick={() => document.getElementById("jude-originals")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-violet-500"><Gamepad2 size={17}/> Explore games <ChevronRight size={16}/></button>
                    <Link href="/blog" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white transition hover:bg-white/[0.12]">Gaming guides <ArrowUpRight size={15}/></Link>
                  </div>
                </div>
                {shooter && <Link href={`/game/${shooter.slug}`} className="group relative min-h-[235px] overflow-hidden bg-[#081527] md:min-h-[330px]" aria-label={`Play ${shooter.title}`}>
                  <img src={shooter.image || SPACE_SHOOTER_IMAGE} alt={shooter.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080d19]/95 via-transparent to-transparent md:bg-gradient-to-r md:from-[#14182b]/70 md:via-transparent md:to-transparent"/>
                  <span className="absolute bottom-5 right-5 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/55 px-3 py-2 text-xs font-bold text-white backdrop-blur">Play Space Shooter <ArrowUpRight size={14}/></span>
                </Link>}
              </div>
            </section>

            {recentlyPlayed.length > 0 && <section id="continue-playing" className="mb-8">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold sm:text-xl"><Clock3 size={19} className="text-violet-400"/> Continue playing</h2>
              <div className="flex snap-x gap-2.5 overflow-x-auto pb-3 [scrollbar-width:thin] [scrollbar-color:#41415e_transparent]">
                {recentlyPlayed.map((game) => <div className="w-[105px] shrink-0 snap-start sm:w-[125px]" key={game.id}><GameTile game={game}/></div>)}
              </div>
            </section>}

            <section id="jude-originals" className="mb-10 scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl"><Zap size={21} className="text-cyan-300"/> Explore our games</h2><p className="mt-1.5 text-sm text-slate-400">Made to play instantly — on desktop or mobile.</p></div>
                {!compactCatalogue && <Link href="/jude-originals" className="text-xs font-bold text-violet-300 hover:text-white">JUDE Originals <ChevronRight size={15} className="inline"/></Link>}
              </div>
              <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${compactCatalogue ? "max-w-[920px]" : "md:grid-cols-3 xl:grid-cols-4"}`}>
                {showcaseGames.map((game) => <GameTile key={game.id} game={game} showDetails/>)}
              </div>
            </section>

            {!compactCatalogue && <>
              <RowSection title="New releases" items={latest.slice(0, 12)} href="/new-games" icon={<Clock3 size={19} className="text-cyan-400"/>}/>
              {games.length > 12 && <RowSection title="Popular right now" items={topPicks} href="/top-games" icon={<Flame size={19} className="text-orange-400"/>}/>}
              {games.length > 26 && <RowSection title="More to discover" items={featured} href="/top-games" icon={<Sparkles size={19} className="text-fuchsia-400"/>}/>}
            </>}

            <div className="mb-9 rounded-2xl border border-violet-400/15 bg-gradient-to-r from-[#1b1b38] via-[#19172d] to-[#121d32] p-5 sm:p-7">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div><span className="text-[11px] font-extrabold uppercase tracking-[.16em] text-cyan-300">BEYOND THE GAMES</span><h2 className="mt-2 text-xl font-black sm:text-2xl">Tips, news & gaming guides</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Get useful guides for popular games, consoles, and everything happening in gaming.</p></div>
                <Link href="/blog" className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-600/25 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-violet-600/45">Browse all articles <ArrowUpRight size={16}/></Link>
              </div>
            </div>
            <LatestArticles/>
          </>}

          {(!compactCatalogue || category !== "All" || Boolean(query.trim())) && <section id="game-library" className="scroll-mt-36">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-xl font-extrabold sm:text-2xl">{query.trim() ? "Search results" : category !== "All" ? `${category} games` : "Explore all games"}</h2><p className="mt-1 text-xs text-slate-400">{filtered.length} games available</p></div>
              {(category !== "All" || query.trim()) && <button onClick={() => {setCategory("All");setQuery("");setPage(1);}} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:text-white">Clear filters</button>}
            </div>
            <div className="mb-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
              {["All", ...categories].map((name) => <button key={name} onClick={() => {setCategory(name);setPage(1);}} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${category === name ? "bg-violet-600 text-white" : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09]"}`}>{name}</button>)}
            </div>
            {pageGames.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {pageGames.map((game) => <GameTile key={game.id} game={game} showDetails/>)}
            </div> : <div className="rounded-xl border border-white/10 bg-white/[0.03] p-10 text-center text-slate-400">No games found. Try another search or category.</div>}
            {maxPage > 1 && <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
              <button disabled={page <= 1} onClick={() => {setPage((p) => Math.max(1, p - 1));scrollToLibrary();}} className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-30">← Prev</button>
              <span className="px-3 text-sm text-slate-400">Page {page} / {maxPage}</span>
              <button disabled={page >= maxPage} onClick={() => {setPage((p) => Math.min(maxPage, p + 1));scrollToLibrary();}} className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-30">Next →</button>
            </div>}
          </section>}
          <footer className="mt-14 border-t border-white/10 pt-6 text-xs leading-6 text-slate-500">JUDE PLAY — Free browser games, curated collections and original games by JUDE Game Studio.</footer>
        </div>
      </div>
    </div>
  </main>;
}
