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
      return applyCors(Response.json({ orders: [] }), request);
    }

    const token = sessionCookie.split("=")[1];
    const payload = await verifyToken(token);
    if (!payload) {
      return applyCors(Response.json({ orders: [] }), request);
    }

    const orders = await prisma.order.findMany({
      where: { userId: payload.userId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const mapped = orders.map((o) => ({
      id: o.id,
      total: o.total,
      status: o.status,
      createdAt: o.createdAt.toISOString(),
      customer: { name: o.customerName, email: o.customerEmail },
      items: o.items.map((i) => ({
        quantity: i.quantity,
        product: {
          ...i.product,
          category: i.product.categorySlug,
          features: JSON.parse(i.product.features),
          objectives: JSON.parse(i.product.objectives),
        },
      })),
    }));

    return applyCors(Response.json({ orders: mapped }), request);
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return applyCors(Response.json({ orders: [] }), request);
  }
}

export async function POST(request: Request) {
  try {
    const cookies = request.headers.get("cookie") || "";
    const sessionCookie = cookies
      .split(";")
      .find((c) => c.trim().startsWith("session="));

    let userId: string | null = null;
    if (sessionCookie) {
      const token = sessionCookie.split("=")[1];
      const payload = await verifyToken(token);
      userId = payload?.userId ?? null;
    }

    const body = await request.json();
    const { items, total, customer } = body;

    if (!items?.length || !customer?.name || !customer?.email) {
      return applyCors(
        Response.json({ error: "Datos de orden incompletos." }, { status: 400 }),
        request
      );
    }

    const order = await prisma.order.create({
      data: {
        userId: userId || "guest",
        total,
        status: "completada",
        customerName: customer.name,
        customerEmail: customer.email,
        items: {
          create: items.map((item: { productId: string; quantity: number; price: number }) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    return applyCors(
      Response.json({
        order: {
          id: order.id,
          total: order.total,
          status: order.status,
          createdAt: order.createdAt.toISOString(),
          customer: { name: order.customerName, email: order.customerEmail },
          items: order.items.map((i) => ({
            quantity: i.quantity,
            product: {
              ...i.product,
              category: i.product.categorySlug,
              features: JSON.parse(i.product.features),
              objectives: JSON.parse(i.product.objectives),
            },
          })),
        },
      }),
      request
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return applyCors(
      Response.json({ error: "Error al crear orden." }, { status: 500 }),
      request
    );
  }
}
