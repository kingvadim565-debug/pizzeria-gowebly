import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { formatGr } from "@/lib/format";
import { deleteItem, toggleItemAvailable } from "./actions";

export default async function AdminMenuPage() {
  await requireAdmin();

  const categories = await prisma.menuCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      items: {
        orderBy: { sortOrder: "asc" },
        include: {
          variants: { orderBy: { sortOrder: "asc" }, include: { size: true } },
        },
      },
    },
  });

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Menu</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/menu/dodatki"
            className="rounded-full border border-linia bg-karta px-4 py-2 text-sm font-bold transition-colors hover:border-brzeg"
          >
            Dodatki i sosy
          </Link>
          <Link
            href="/admin/menu/nowa"
            className="rounded-full bg-pomidor px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-pomidor-hover"
          >
            + Nowa pozycja
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        {categories.map((category) => (
          <section key={category.id}>
            <h2 className="font-display mb-3 text-xl font-bold">
              {category.name}
            </h2>
            <div className="overflow-x-auto rounded-3xl border border-linia bg-karta">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-linia text-xs tracking-wider text-tekst-slaby uppercase">
                    <th className="px-4 py-3 font-bold">Nr</th>
                    <th className="px-4 py-3 font-bold">Nazwa</th>
                    <th className="px-4 py-3 font-bold">Ceny</th>
                    <th className="px-4 py-3 font-bold">Oznaczenia</th>
                    <th className="px-4 py-3 font-bold">Dostępność</th>
                    <th className="px-4 py-3 font-bold">Akcje</th>
                  </tr>
                </thead>
                <tbody>
                  {category.items.map((item) => (
                    <tr
                      key={item.id}
                      className={`border-b border-linia/60 last:border-0 ${
                        item.available ? "" : "opacity-50"
                      }`}
                    >
                      <td className="px-4 py-3">{item.no}</td>
                      <td className="px-4 py-3 font-bold">{item.name}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {item.variants
                          .map(
                            (v) =>
                              `${v.size ? v.size.label : (v.label ?? "")} ${formatGr(v.priceGr)}`.trim(),
                          )
                          .join(" · ")}
                      </td>
                      <td className="px-4 py-3">
                        {[item.badge, item.seasonal ? "SEZONOWA" : null]
                          .filter(Boolean)
                          .join(", ")}
                      </td>
                      <td className="px-4 py-3">
                        <form action={toggleItemAvailable.bind(null, item.id)}>
                          <button
                            type="submit"
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              item.available
                                ? "bg-bazylia/15 text-bazylia"
                                : "bg-pomidor/15 text-pomidor"
                            }`}
                          >
                            {item.available ? "Dostępna" : "Ukryta"}
                          </button>
                        </form>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/menu/${item.id}`}
                            className="font-bold text-pomidor underline-offset-2 hover:underline"
                          >
                            Edytuj
                          </Link>
                          <form action={deleteItem.bind(null, item.id)}>
                            <ConfirmSubmitButton
                              message={`Usunąć pozycję „${item.name}”? Tej operacji nie można cofnąć.`}
                              className="font-semibold text-tekst-slaby hover:text-pomidor"
                            >
                              Usuń
                            </ConfirmSubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
