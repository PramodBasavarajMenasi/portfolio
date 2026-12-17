import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../keystatic.config";
import { editorEnabled } from "../../../keystatic/enabled";

// Keystatic's login and save API. The GitHub App's id and secrets come from env vars
// (KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET, KEYSTATIC_SECRET), never from code.
// The handler is created on the first request, not at build time: without those env vars it
// refuses to load, and the site must still build (the editor then answers 404).
let handler: ReturnType<typeof makeRouteHandler> | undefined;
const get = () => (handler ??= makeRouteHandler({ config }));
const off = () => new Response("Not found", { status: 404 });

export const dynamic = "force-dynamic";
export const GET = (req: Request) => (editorEnabled() ? get().GET(req) : off());
export const POST = (req: Request) => (editorEnabled() ? get().POST(req) : off());
