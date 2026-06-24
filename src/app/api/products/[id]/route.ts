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
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      return applyCors(
        Response.json({ error: "Producto no encontrado." }, { status: 404 }),
        request
      );
    }

    return applyCors(
      Response.json({
        product: {
          ...product,
          category: product.category.slug,
          features: JSON.parse(product.features),
          objectives: JSON.parse(product.objectives),
        },
      }),
      request
    );
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return applyCors(
      Response.json({ error: "Error al obtener producto." }, { status: 500 }),
      request
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.description && { description: body.description }),
        ...(body.price && { price: parseFloat(body.price) }),
        ...(body.category && { categorySlug: body.category }),
        ...(body.image && { image: body.image }),
        ...(body.badge !== undefined && { badge: body.badge }),
        ...(body.featured !== undefined && { featured: body.featured }),
        ...(body.age && { age: body.age }),
        ...(body.level && { level: body.level }),
        ...(body.features && { features: JSON.stringify(body.features) }),
        ...(body.objectives && { objectives: JSON.stringify(body.objectives) }),
      },
      include: { category: true },
    });

    return applyCors(
      Response.json({
        product: {
          ...product,
          category: product.category.slug,
          features: JSON.parse(product.features),
          objectives: JSON.parse(product.objectives),
        },
      }),
      request
    );
  } catch (error) {
    console.error("PUT /api/products/[id] error:", error);
    return applyCors(
      Response.json({ error: "Error al actualizar producto." }, { status: 500 }),
      request
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return applyCors(Response.json({ ok: true }), request);
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return applyCors(
      Response.json({ error: "Error al eliminar producto." }, { status: 500 }),
      request
    );
  }
}
