
import type { Metadata } from "next";
import { supabase } from "@/app/lib/supabase";
import HomeClient from "@/app/components/HomeClient";

// Always fetch the latest published games
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.jude-play.com/",
  },
};

export default async function HomePage() {
  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Home games error:", error.message);
  }

  return <HomeClient initialGames={games || []} />;
}
