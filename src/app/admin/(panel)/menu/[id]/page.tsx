import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/admin/ItemForm";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";

export default async function AdminEditItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [item, sizes] = await Promise.all([
    prisma.menuItem.findUnique({
      where: { id },
      include: {
        variants: { orderBy: { sortOrder: "asc" } },
        category: true,
      },
    }),
    prisma.size.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!item) notFound();

  return (
    <>
      <Link
        href="/admin/menu"
        className="text-sm font-semibold text-tekst-slaby hover:text-tekst"
      >
        ← Wróć do menu
      </Link>
      <h1 className="font-display mt-1 mb-2 text-3xl font-bold">
        Edytuj: {item.name}
      </h1>
      <p className="mb-6 text-sm text-tekst-slaby">
        Kategoria: {item.category.name}
      </p>
      <ItemForm
        item={item}
        categoryId={item.categoryId}
        categoryType={item.category.type}
        sizes={sizes}
      />
    </>
  );
}
