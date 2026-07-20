import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";

test.describe("Panel administracyjny", () => {
  test("wejście na /admin bez sesji przekierowuje na logowanie", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(
      page.getByRole("button", { name: "Zaloguj się" }),
    ).toBeVisible();
  });

  test("błędne hasło nie loguje", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("E-mail").fill(ADMIN_EMAIL || "admin@barney.local");
    await page.getByLabel("Hasło").fill("na-pewno-zle-haslo");
    await page.getByRole("button", { name: "Zaloguj się" }).click();
    // filtr po tekście — Next dokłada własny pusty live region z role="alert"
    await expect(
      page.getByRole("alert").filter({ hasText: "Nieprawidłowy" }),
    ).toContainText("Nieprawidłowy e-mail lub hasło");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("logowanie i podgląd zamówień", async ({ page }) => {
    test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, "Brak ADMIN_EMAIL/PASSWORD w .env");

    await page.goto("/admin/login");
    await page.getByLabel("E-mail").fill(ADMIN_EMAIL);
    await page.getByLabel("Hasło").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Zaloguj się" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: "Zamówienia" }),
    ).toBeVisible();

    // wylogowanie
    await page.getByRole("button", { name: "Wyloguj" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
