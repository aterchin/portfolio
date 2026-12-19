import { PageWrapper } from "@/components/layout/PageWrapper/PageWrapper";
import { SimpleList } from "@/components/ui/SimpleList/SimpleList";
import { SectionLabel } from "@/components/ui/SectionLabel/SectionLabel";
import { Hero } from "@/components/home/Hero/Hero";
import { RecentlyViewedNotes } from "@/components/home/RecentlyViewedNotes/RecentlyViewedNotes";

import { getNotes } from "@/lib/mdx";
import type { Note } from "@/lib/types";
import styles from "./page.module.css";

const SELECTED_NOTE_SLUGS = [
  "mdx-codeblock-component",
  "mdx-wide-codeblocks",
  "wordpress-migrate-database",
] as const;

export default function Home() {
  const notes = getNotes().filter((n) => n.status !== "draft");
  const notesBySlug = new Map<string, Note>(
    notes.map((note) => [note.slug, note]),
  );
  const selectedNotes = SELECTED_NOTE_SLUGS.flatMap((slug) => {
    const note = notesBySlug.get(slug);
    return note ? [note] : [];
  });

  return (
    <PageWrapper>
      <Hero />
      <div className={styles.layout}>
        <div className={styles.main}>
          <RecentlyViewedNotes
            catalog={notes.map((note) => ({
              slug: note.slug,
              title: note.title,
              subtitle: note.subtitle,
              summary: note.summary,
              status: note.status,
            }))}
          />
        </div>
        <aside className={styles.sidebar}>
          <SectionLabel>Selected notes</SectionLabel>
          {selectedNotes.length > 0 && (
            <SimpleList
              items={selectedNotes.map((item) => ({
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
