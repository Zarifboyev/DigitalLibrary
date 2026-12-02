import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: "Fiction", description: "Novels, short stories, and literary works." },
    { name: "Science", description: "Popular science, research, and technology." },
    { name: "History", description: "World history and historical biographies." },
  ];

  const savedCategories = await Promise.all(
    categories.map(({ name, description }) =>
      prisma.category.upsert({
        where: { name },
        update: { description },
        create: { name, description },
      }),
    ),
  );
  const categoryByName = new Map(savedCategories.map((category) => [category.name, category.id]));
  const books = [
    {
      title: "Pride and Prejudice",
      author: "Jane Austen",
      isbn: "9780141439518",
      description: "A classic novel of manners, family, and first impressions.",
      availableCopies: 4,
      categoryName: "Fiction",
    },
    {
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      isbn: "9780743273565",
      description: "A novel set amid the glamour and disillusionment of the Jazz Age.",
      availableCopies: 3,
      categoryName: "Fiction",
    },
    {
      title: "A Brief History of Time",
      author: "Stephen Hawking",
      isbn: "9780553380163",
      description: "An introduction to cosmology and the nature of the universe.",
      availableCopies: 2,
      categoryName: "Science",
    },
    {
      title: "Sapiens",
      author: "Yuval Noah Harari",
      isbn: "9780062316097",
      description: "A history of humankind, from early ancestors to modern society.",
      availableCopies: 5,
      categoryName: "History",
    },
  ];

  for (const { categoryName, ...book } of books) {
    const categoryId = categoryByName.get(categoryName);
    if (!categoryId) throw new Error(`Missing seeded category: ${categoryName}`);
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: { ...book, categoryId },
      create: { ...book, categoryId },
    });
  }

  const passwordHash = await bcrypt.hash("DemoLibrary123!", 12);
  await prisma.user.upsert({
    where: { email: "demo@digitallibrary.local" },
    update: { name: "Demo Librarian", passwordHash, role: UserRole.ADMIN },
    create: {
      name: "Demo Librarian",
      email: "demo@digitallibrary.local",
      passwordHash,
      role: UserRole.ADMIN,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
