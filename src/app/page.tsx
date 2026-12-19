import { PageWrapper } from "@/components/layout/PageWrapper/PageWrapper";
import { SimpleList } from "@/components/ui/SimpleList/SimpleList";
import { SectionLabel } from "@/components/ui/SectionLabel/SectionLabel";
import { Hero } from "@/components/home/Hero/Hero";

import { getNotes } from "@/lib/mdx";
import type { Note } from "@/lib/types";
import styles from "./page.module.css";

const FEATURED_NOTE_SLUGS = [
  "mdx-wide-codeblocks",
  "mdx-codeblock-component",
  "wordpress-migrate-database",
] as const;

export default function Home() {
  const notes = getNotes().filter((n) => n.status !== "draft");
  const notesBySlug = new Map<string, Note>(
    notes.map((note) => [note.slug, note]),
  );
  const featuredNotes = FEATURED_NOTE_SLUGS.flatMap((slug) => {
    const note = notesBySlug.get(slug);
    return note ? [note] : [];
  });

  return (
    <PageWrapper>
      <Hero />
      <div className={styles.layout}>
        <div className={styles.main}>
        </div>
        <aside className={styles.sidebar}>
          <SectionLabel>Featured notes</SectionLabel>
          {featuredNotes.length > 0 && (
            <SimpleList
              items={featuredNotes.map((item) => ({
                href: `/notes/${item.slug}`,
                title: item.title,
              }))}
            />
          )}
        </aside>
      </div>
    </PageWrapper>
  );
}
