import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { createToken } from "@/lib/auth";
import { applyCors, handleOptions, setSessionCookie } from "@/lib/cors-cookie";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return applyCors(
        Response.json({ error: "Todos los campos son obligatorios." }, { status: 400 }),
        request
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return applyCors(
        Response.json({ error: "Este email ya está registrado." }, { status: 400 }),
        request
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    const token = await createToken({ userId: user.id, email: user.email });

    const response = Response.json({
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
    });

    response.headers.set("Set-Cookie", setSessionCookie(token));

    return applyCors(response, request);
  } catch (error) {
    console.error("Register error:", error);
    return applyCors(
      Response.json({ error: "Error interno del servidor." }, { status: 500 }),
      request
    );
  }
}
