"use client";

import { useSyncExternalStore } from "react";
import { ContentList } from "@/components/ui/ContentList/ContentList";
import { SectionLabel } from "@/components/ui/SectionLabel/SectionLabel";
import {
  getRecentNotesServerSnapshot,
  getRecentNotesSnapshot,
  subscribeRecentNotes,
} from "@/lib/recentNotes";
import type { Note } from "@/lib/types";

export type RecentNoteCatalogItem = Pick<
  Note,
  "slug" | "title" | "subtitle" | "summary" | "status"
>;

interface RecentlyViewedNotesProps {
  catalog: RecentNoteCatalogItem[];
}

export function RecentlyViewedNotes({ catalog }: RecentlyViewedNotesProps) {
  // Server snapshot is empty: localStorage is unavailable during SSR.
  const recents = useSyncExternalStore(
    subscribeRecentNotes,
    getRecentNotesSnapshot,
    getRecentNotesServerSnapshot,
  );

  const notesBySlug = new Map(catalog.map((note) => [note.slug, note]));
  const items = recents.flatMap((recent) => {
    const note = notesBySlug.get(recent.slug);
    return note ? [note] : [];
  });

  if (items.length === 0) return null;

  return (
    <section>
      <SectionLabel>Recently viewed</SectionLabel>
      <ContentList
        items={items.map((note) => ({
          href: `/notes/${note.slug}`,
          title: note.title,
          subtitle: note.subtitle,
          summary: note.summary,
          tags: [],
          status: note.status,
        }))}
      />
    </section>
  );
}
