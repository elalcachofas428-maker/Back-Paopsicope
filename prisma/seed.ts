import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcrypt";
import { categories, products } from "../src/data/products";

const url = process.env.DATABASE_URL || "file:./dev.db";
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  for (const cat of categories) {
    const { productCount: _, ...catData } = cat;
    void _;
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: catData,
      create: catData,
    });
  }
  console.log(`✓ ${categories.length} categories created`);

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        title: p.title,
        description: p.description,
        price: p.price,
        categorySlug: p.category,
        image: p.image,
        badge: p.badge ?? null,
        featured: p.featured ?? false,
        age: p.age,
        level: p.level,
        features: JSON.stringify(p.features ?? []),
        objectives: JSON.stringify(p.objectives ?? []),
      },
      create: {
        id: p.id,
        title: p.title,
        description: p.description,
        price: p.price,
        categorySlug: p.category,
        image: p.image,
        badge: p.badge ?? null,
        featured: p.featured ?? false,
        age: p.age,
        level: p.level,
        features: JSON.stringify(p.features ?? []),
        objectives: JSON.stringify(p.objectives ?? []),
      },
    });
  }
  console.log(`✓ ${products.length} products created`);

  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@paolapsicope.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@paolapsicope.com",
      password: adminPassword,
    },
  });
  console.log("✓ admin user created (admin@paolapsicope.com / admin123)");

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
