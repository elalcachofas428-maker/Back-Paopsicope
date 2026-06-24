import { MercadoPagoConfig, Preference } from "mercadopago";
import { prisma } from "@/lib/prisma";
import { applyCors, handleOptions } from "@/lib/cors-cookie";

const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

export async function OPTIONS(request: Request) {
  return handleOptions(request);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, customer } = body;

    if (!items?.length || !customer?.name || !customer?.email) {
      return applyCors(
        Response.json({ error: "Datos incompletos." }, { status: 400 }),
        request
      );
    }

    const total = items.reduce(
      (s: number, i: { price: number; quantity: number }) =>
        s + i.price * i.quantity,
      0
    );

    const order = await prisma.order.create({
      data: {
        userId: "guest",
        total,
        status: MP_ACCESS_TOKEN ? "pendiente" : "completada",
        customerName: customer.name,
        customerEmail: customer.email,
        items: {
          create: items.map(
            (i: { productId: string; quantity: number; price: number }) => ({
              productId: i.productId,
              quantity: i.quantity,
              price: i.price,
            })
          ),
        },
      },
    });

    if (!MP_ACCESS_TOKEN) {
      return applyCors(
        Response.json({
          demo: true,
          orderId: order.id,
          init_point: `${FRONTEND_URL}/checkout/success?order_id=${order.id}`,
        }),
        request
      );
    }

    const client = new MercadoPagoConfig({ accessToken: MP_ACCESS_TOKEN });
    const preference = new Preference(client);

    const result = await preference.create({
      body: {
        items: items.map(
          (i: { title: string; price: number; quantity: number }) => ({
            title: i.title,
            unit_price: i.price,
            quantity: i.quantity,
            currency_id: "ARS",
          })
        ),
        payer: { name: customer.name, email: customer.email },
        back_urls: {
          success: `${FRONTEND_URL}/checkout/success`,
          failure: `${FRONTEND_URL}/checkout/failure`,
          pending: `${FRONTEND_URL}/checkout/failure`,
        },
        auto_return: "approved",
        external_reference: order.id,
      },
    });

    return applyCors(
      Response.json({ init_point: result.init_point, orderId: order.id }),
      request
    );
  } catch (error) {
    console.error("Error creating payment:", error);
    return applyCors(
      Response.json(
        { error: "Error al procesar el pago." },
        { status: 500 }
      ),
      request
    );
  }
}
