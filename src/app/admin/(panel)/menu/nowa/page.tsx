import Link from "next/link";
import { ItemForm } from "@/components/admin/ItemForm";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";

export default async function AdminNewItemPage({
  searchParams,
}: {
  searchParams: Promise<{ kategoria?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;

  const [categories, sizes] = await Promise.all([
    prisma.menuCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.size.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const selected =
    categories.find((c) => c.slug === params.kategoria) ?? categories[0];

  return (
    <>
      <Link
        href="/admin/menu"
        className="text-sm font-semibold text-tekst-slaby hover:text-tekst"
      >
        ← Wróć do menu
      </Link>
      <h1 className="font-display mt-1 mb-4 text-3xl font-bold">
        Nowa pozycja menu
      </h1>

      <p className="mb-2 text-sm font-bold">Kategoria:</p>
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/admin/menu/nowa?kategoria=${category.slug}`}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
              category.id === selected.id
                ? "border-pomidor bg-pomidor/10 text-pomidor"
                : "border-linia bg-karta hover:border-brzeg"
            }`}
          >
            {category.name}
          </Link>
        ))}
      </div>

      <ItemForm
        categoryId={selected.id}
        categoryType={selected.type}
        sizes={sizes}
      />
    </>
  );
}
