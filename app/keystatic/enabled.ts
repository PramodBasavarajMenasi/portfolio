// On in `npm run dev` (local mode). In production only when the GitHub App's env vars are set.
export function editorEnabled() {
  return (
    process.env.NODE_ENV === "development" ||
    Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET)
  );
}
