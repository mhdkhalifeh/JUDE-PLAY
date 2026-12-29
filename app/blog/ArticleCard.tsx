import Link from "next/link";

export type ArticleCardData = {
  published_at: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  cover_image: string | null;
};

export const ARTICLE_CARD_FIELDS = "title,slug,excerpt,category,cover_image,published_at";

export const ARTICLE_AUTHOR = "Mohammed Khalifeh";

function formattedDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function ArticleByline({ publishedAt }: { publishedAt: string | null }) {
  const dateLabel = formattedDate(publishedAt);
  return (
    <p dir="ltr" className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm leading-6 text-slate-300">
      <span>By <strong className="font-semibold text-white">{ARTICLE_AUTHOR}</strong></span>
      {dateLabel && (
        <span className="text-slate-400">Published <time dateTime={publishedAt || undefined}>{dateLabel}</time></span>
      )}
    </p>
  );
}

export function articleHref(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`;
}

export function categoryLabel(category: string | null) {
  return category?.trim() || "Gaming";
}

export default function ArticleCard({ article }: { article: ArticleCardData }) {
  return (
    <article className="h-full">
      <Link href={articleHref(article.slug)} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101526] transition hover:border-fuchsia-400/50 focus-visible:outline focus-visible:outline-cyan-300">
        <div className="aspect-video overflow-hidden bg-gradient-to-br from-[#29214b] to-[#10253c]">
          {article.cover_image && (
            <img src={article.cover_image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-300 motion-safe:group-hover:scale-105" />
          )}
        </div>
        <div className="p-5">
          <p dir="auto" className="text-xs font-bold text-cyan-300">{categoryLabel(article.category)}</p>
          <h3 dir="auto" className="mt-2 text-lg font-extrabold leading-snug text-white group-hover:text-fuchsia-200">{article.title}</h3>
          <ArticleByline publishedAt={article.published_at} />
          {article.excerpt?.trim() && <p dir="auto" className="mt-2 line-clamp-2 text-sm leading-6 text-slate-300">{article.excerpt.trim().replace(/([.!?])\s+Copy$/, "$1")}</p>}
        </div>
      </Link>
    </article>
  );
}
