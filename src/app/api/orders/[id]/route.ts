import { prisma } from "@/lib/prisma";
import { applyCors, handleOptions } from "@/lib/cors-cookie";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      return applyCors(
        Response.json({ error: "Orden no encontrada." }, { status: 404 }),
        request
      );
    }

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
    console.error("GET /api/orders/[id] error:", error);
    return applyCors(
      Response.json({ error: "Error al obtener orden." }, { status: 500 }),
      request
    );
  }
}
