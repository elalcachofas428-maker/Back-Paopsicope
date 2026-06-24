import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { applyCors, handleOptions } from "@/lib/cors-cookie";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function GET(request: Request) {
  try {
    const cookies = request.headers.get("cookie") || "";
    const sessionCookie = cookies
      .split(";")
      .find((c) => c.trim().startsWith("session="));
    if (!sessionCookie) {
      return applyCors(Response.json({ user: null }), request);
    }

    const token = sessionCookie.split("=")[1];
    const payload = await verifyToken(token);
    if (!payload) {
      return applyCors(Response.json({ user: null }), request);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    if (!user) {
      return applyCors(Response.json({ user: null }), request);
    }

    return applyCors(
      Response.json({
        user: { ...user, createdAt: user.createdAt.toISOString() },
      }),
      request
    );
  } catch {
    return applyCors(Response.json({ user: null }), request);
  }
}
