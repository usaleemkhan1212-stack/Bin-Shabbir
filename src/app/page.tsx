import type { Metadata } from "next";

import { CollectionCarousel } from "~/components/home/CollectionCarousel";
import { FeaturedStory } from "~/components/home/FeaturedStory";
import { FindYourAura } from "~/components/home/FindYourAura";
import { HeritageStory } from "~/components/home/HeritageStory";
import { Hero } from "~/components/home/Hero";
import { HomeBanner } from "~/components/home/HomeBanner";
import { Journal } from "~/components/home/Journal";
import { ScentExplorer } from "~/components/home/ScentExplorer";
import { BRAND } from "~/data/brand";
import { loadCatalog } from "~/lib/catalog";
import { getInstagramPosts } from "~/lib/instagram";
import { MODE } from "~/lib/mode";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} — ${BRAND.tagline}` },
};

/** Rebuilt at most every 15 minutes, so a live Instagram feed stays fresh. */
export const revalidate = 900;

export default async function Home() {
  const entries = loadCatalog();
  const instagram = await getInstagramPosts(process.env.INSTAGRAM_ACCESS_TOKEN);

  return (
    <main id="main-content" tabIndex={-1}>
      <HomeBanner />
      <CollectionCarousel />
      <Hero />
      <ScentExplorer entries={entries} mode={MODE} />
      <FeaturedStory entries={entries} mode={MODE} />
      <FindYourAura />
      <HeritageStory />
      <Journal posts={instagram} />
    </main>
  );
}
