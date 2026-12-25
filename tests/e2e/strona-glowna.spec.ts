import { expect, test } from "@playwright/test";

test.describe("Strona główna", () => {
  test("renderuje menu i kontakt bez błędów konsoli", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await page.goto("/");

    await expect(page).toHaveTitle(/Pizzeria Barney/);
    await expect(
      page.getByRole("heading", { name: "Którą dziś kroimy?" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Menu", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Kontakt" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("brak poziomego scrolla na telefonie, tablecie i komputerze", async ({
    page,
  }) => {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `${width} px`).toBe(false);
    }
  });

  test("pełne menu w zakładkach: 30 pizz z cenami", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#menu article")).toHaveCount(30);
    await expect(page.getByRole("heading", { name: /Supreme/ })).toBeVisible();

    await page.getByRole("tab", { name: "Sezonowe" }).click();
    await expect(
      page.getByRole("heading", { name: /Ze szparagami/ }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /Supreme/ })).toBeHidden();

    for (const [tab, item] of [
      ["Cienkie ciasto", "Rimini"],
      ["Pierogi", "Ruskie"],
      ["Przystawki", "Frytki 250 g"],
      ["Napoje", "Coca-Cola 1,0 l"],
    ]) {
      await page.getByRole("tab", { name: tab }).click();
      await expect(page.getByRole("heading", { name: item })).toBeVisible();
    }

    await page.getByRole("tab", { name: "Dodatki i sosy" }).click();
    await expect(
      page.getByRole("rowheader", { name: "Dodatkowy ser" }),
    ).toBeVisible();
  });

  test("odnośnik z adresu otwiera właściwą zakładkę", async ({ page }) => {
    await page.goto("/#napoje");
    await expect(page.getByRole("tab", { name: "Napoje" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("kawałek na pierwszym ekranie zmienia pizzę na karcie", async ({
    page,
  }) => {
    await page.goto("/");
    const hero = page.getByRole("region", { name: "Którą dziś kroimy?" });
    await hero.getByRole("button", { name: "Następny kawałek" }).click();
    await expect(
      hero.getByRole("button", { name: "Dodaj do koszyka: Morska" }),
    ).toBeVisible();
  });
});
