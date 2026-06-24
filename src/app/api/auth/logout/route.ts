import { applyCors, handleOptions, setSessionCookie } from "@/lib/cors-cookie";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function POST(request: Request) {
  const response = Response.json({ ok: true });
  response.headers.set("Set-Cookie", setSessionCookie(""));
  return applyCors(response, request);
}
