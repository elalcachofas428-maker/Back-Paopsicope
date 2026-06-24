import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { createToken } from "@/lib/auth";
import { applyCors, handleOptions, setSessionCookie } from "@/lib/cors-cookie";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return applyCors(
        Response.json({ error: "Email y contraseña son obligatorios." }, { status: 400 }),
        request
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return applyCors(
        Response.json({ error: "Email o contraseña incorrectos." }, { status: 401 }),
        request
      );
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return applyCors(
        Response.json({ error: "Email o contraseña incorrectos." }, { status: 401 }),
        request
      );
    }

    const token = await createToken({ userId: user.id, email: user.email });

    const response = Response.json({
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
    });

    response.headers.set("Set-Cookie", setSessionCookie(token));

    return applyCors(response, request);
  } catch (error) {
    console.error("Login error:", error);
    return applyCors(
      Response.json({ error: "Error interno del servidor." }, { status: 500 }),
      request
    );
  }
}
