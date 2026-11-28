
import type { Metadata } from "next";
import { supabase } from "@/app/lib/supabase";
import HomeClient from "@/app/components/HomeClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.jude-play.com/",
  },
};

export default async function HomePage() {
  const { data: games } = await supabase
    .from("games")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return <HomeClient initialGames={games || []} />;
}
