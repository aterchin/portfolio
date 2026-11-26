import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Project, Note } from "./types";
import { extractMdxHeadings, type HeadingData } from "./headings";

const CONTENT_DIR = path.join(process.cwd(), "src/content");

// Catch authoring errors
const NOTE_REQUIRED = [
  "title", 
  "slug", 
  "date", 
  "summary", 
  "tags"
] as const;
const PROJECT_REQUIRED = [
  "title",
  "slug",
  "date",
  "summary",
  "tags",
  "type",
] as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Read a single MDX file, parse frontmatter, return typed data + raw content string.
// The content string is the MDX body after the frontmatter block — not yet rendered.
// WIP drafts may have no --- block yet — skip those in listings; validate only when present.
function hasFrontmatterBlock(filePath: string): boolean {
  const raw = fs.readFileSync(filePath, "utf-8");
  return raw.startsWith("---");
}

function parseFile<T>(
  filePath: string,
  required: readonly string[],
): T & { content: string } {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  // gray-matter parses unquoted YAML dates as Date objects.
  // Coerce both fields to YYYY-MM-DD so callers can treat them as strings.
  coerceIsoDate(data, "date");
  coerceIsoDate(data, "updated");

  assertRequiredFields(data, required, filePath);
  assertIsoDate(data, filePath);

  return { ...(data as T), content };
}

function assertRequiredFields(
  data: Record<string, unknown>,
  required: readonly string[],
  filePath: string,
): void {
  const missing = required.filter((key) => {
    const value = data[key];
    if (value === undefined || value === null) return true;
    if (typeof value === "string" && value.trim() === "") return true;
    if (Array.isArray(value) && value.length === 0) return true; // optional: empty tags
    return false;
  });
  if (missing.length > 0) {
    throw new Error(
      `Missing required frontmatter (${missing.join(", ")}) in ${filePath}`,
    );
  }
}

function assertIsoDate(data: Record<string, unknown>, filePath: string): void {
  const date = data.date;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(
      `Invalid or missing "date" (expected YYYY-MM-DD) in ${filePath}`,
    );
  }
}

function coerceIsoDate(data: Record<string, unknown>, key: string): void {
  const value = data[key];
  if (value instanceof Date) {
    data[key] = value.toISOString().split("T")[0];
  }
}

function mdxFiles(dir: string): string[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"));
}

// Frontmatter only — drops the MDX body returned by parseFile.
function frontmatterOnly<T>(
  filePath: string,
  required: readonly string[],
): T {
  const { content, ...frontmatter } = parseFile<T>(filePath, required);
  void content;
  return frontmatter as T;
}

// Drafts are hidden in production; `next dev` keeps them visible for preview.
function isDraft(status: string | undefined): boolean {
  return status === "draft" && process.env.NODE_ENV !== "development";
}

// ─── Work ─────────────────────────────────────────────────────────────────────

const WORK_DIR = path.join(CONTENT_DIR, "work");

// All published projects, sorted newest first.
// Used by the home page ProjectGrid and the work index page.
export function getProjects(): Project[] {
  return mdxFiles(WORK_DIR)
    .filter((file) => hasFrontmatterBlock(path.join(WORK_DIR, file)))
    .map((file) =>
      frontmatterOnly<Project>(path.join(WORK_DIR, file), PROJECT_REQUIRED),
    )
    .filter((p) => !isDraft(p.status))
    .sort((a, b) => b.date.localeCompare(a.date));
}

// A single project by slug, including the raw MDX content string + headings.
// Returns null if the file doesn't exist — callers should notFound().
export function getProject(
  slug: string,
): (Project & { content: string; headings: HeadingData[] }) | null {
  const filePath = path.join(WORK_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath) || !hasFrontmatterBlock(filePath)) return null;

  const project = parseFile<Project>(filePath, PROJECT_REQUIRED);
  if (isDraft(project.status)) return null;

  const headings = extractMdxHeadings(project.content);

  return { ...project, headings };
}

// Published work slugs only — used in generateStaticParams.
export function getProjectSlugs(): string[] {
  return mdxFiles(WORK_DIR)
    .filter((file) => {
      const filePath = path.join(WORK_DIR, file);
      if (!hasFrontmatterBlock(filePath)) return false;
      return !isDraft(frontmatterOnly<Project>(filePath, PROJECT_REQUIRED).status);
    })
    .map((f) => f.replace(".mdx", ""));
}

// ─── Notes ────────────────────────────────────────────────────────────────────

const NOTES_DIR = path.join(CONTENT_DIR, "notes");

export function getNotes(): Note[] {
  return mdxFiles(NOTES_DIR)
    .filter((file) => hasFrontmatterBlock(path.join(NOTES_DIR, file)))
    .map((file) =>
      frontmatterOnly<Note>(path.join(NOTES_DIR, file), NOTE_REQUIRED),
    )
    .filter((n) => !isDraft(n.status))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getNote(
  slug: string,
): (Note & { content: string; headings: HeadingData[] }) | null {
  const filePath = path.join(NOTES_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath) || !hasFrontmatterBlock(filePath)) return null;

  const note = parseFile<Note>(filePath, NOTE_REQUIRED);
  if (isDraft(note.status)) return null;

  const headings = extractMdxHeadings(note.content);

  return { ...note, headings };
}

// Published note slugs only — used in generateStaticParams.
export function getNoteSlugs(): string[] {
  return mdxFiles(NOTES_DIR)
    .filter((file) => {
      const filePath = path.join(NOTES_DIR, file);
      if (!hasFrontmatterBlock(filePath)) return false;
      return !isDraft(frontmatterOnly<Note>(filePath, NOTE_REQUIRED).status);
    })
    .map((f) => f.replace(".mdx", ""));
}
