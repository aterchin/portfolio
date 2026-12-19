"use client";

import { useEffect } from "react";
import { recordRecentNote } from "@/lib/recentNotes";

interface RecordNoteViewProps {
  slug: string;
}

// Note pages are Server Components, so localStorage writes live here.
export function RecordNoteView({ slug }: RecordNoteViewProps) {
  useEffect(() => {
    recordRecentNote(slug);
  }, [slug]);

  return null;
}
