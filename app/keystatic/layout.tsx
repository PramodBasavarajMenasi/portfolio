import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KeystaticApp from "./keystatic";
import { editorEnabled } from "./enabled";

export const metadata: Metadata = { title: "Editor", robots: { index: false, follow: false } };

// The editor. Visitors to the live site only see a GitHub login; saving needs write access to
// the repo. It is turned off (404) on a deploy that has no Keystatic GitHub App configured.
export default function KeystaticLayout() {
  if (!editorEnabled()) notFound();
  return <KeystaticApp />;
}
