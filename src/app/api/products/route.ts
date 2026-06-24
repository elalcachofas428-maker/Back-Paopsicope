import { prisma } from "@/lib/prisma";
import { applyCors, handleOptions } from "@/lib/cors-cookie";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function GET(request: Request) {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });

    const mapped = products.map((p) => ({
      ...p,
      category: p.category.slug,
      features: JSON.parse(p.features),
      objectives: JSON.parse(p.objectives),
    }));

    return applyCors(Response.json({ products: mapped }), request);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return applyCors(
      Response.json({ error: "Error al obtener productos." }, { status: 500 }),
      request
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const product = await prisma.product.create({
      data: {
        title: body.title,
        description: body.description,
        price: parseFloat(body.price),
        categorySlug: body.category,
        image: body.image || "/images/products/placeholder.jpg",
        badge: body.badge || null,
        featured: body.featured ?? false,
        age: body.age,
        level: body.level,
        features: JSON.stringify(body.features || []),
        objectives: JSON.stringify(body.objectives || []),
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
    console.error("POST /api/products error:", error);
    return applyCors(
      Response.json({ error: "Error al crear producto." }, { status: 500 }),
      request
    );
  }
}
