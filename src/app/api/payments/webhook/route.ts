import { prisma } from "@/lib/prisma";
import { applyCors } from "@/lib/cors-cookie";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.type === "payment") {
      const paymentData = body.data || {};
      const orderId = paymentData.external_reference;
      const status = paymentData.status;

      if (orderId && status === "approved") {
        await prisma.order.update({
          where: { id: orderId },
          data: { status: "completada" },
        });
      }
    }

    return applyCors(Response.json({ ok: true }), request);
  } catch {
    return applyCors(Response.json({ ok: false }, { status: 500 }), request);
  }
}
