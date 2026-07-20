import { expect, test } from "@playwright/test";

test.describe("Strona główna", () => {
  test("renderuje wszystkie sekcje bez błędów konsoli", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await page.goto("/");

    await expect(page).toHaveTitle(/Pizzeria Barney/);
    await expect(
      page.getByRole("heading", { name: "Nasze pizze" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Dodatki i sosy" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Pierogi z pieca" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Małe co nieco przed pizzą" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Napoje" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Kontakt" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("brak poziomego scrolla na mobile (375 px)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("pełne menu: 30 pizz z cenami", async ({ page }) => {
    await page.goto("/");
    const rows = page.locator("#menu article");
    await expect(rows).toHaveCount(30);
    await expect(page.getByText("Supreme")).toBeVisible();
    await expect(page.getByText("Sezonowa: Ze szparagami")).toBeVisible();
  });
});
