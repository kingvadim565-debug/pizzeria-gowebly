import { expect, test } from "@playwright/test";

test.describe("Zamówienie online — happy path", () => {
  test("konfiguracja pizzy, koszyk, checkout i potwierdzenie", async ({
    page,
  }) => {
    await page.goto("/");

    // Sekcja menu z animowanym zygzakiem
    await expect(
      page.getByRole("heading", { name: "Nasze pizze" }),
    ).toBeVisible();

    // Otwórz konfigurator pierwszej pizzy
    await page
      .getByRole("button", { name: /Dodaj do koszyka/ })
      .first()
      .click();
    const dialog = page.getByRole("dialog", { name: /Margherita/ });
    await expect(dialog).toBeVisible();

    // Wybierz rozmiar Średnia — cena na przycisku aktualizuje się
    await dialog.getByText("Średnia · 30 cm").click();
    await expect(
      dialog.getByRole("button", { name: /Dodaj do koszyka · 34,00 zł/ }),
    ).toBeVisible();

    await dialog.getByRole("button", { name: /Dodaj do koszyka · / }).click();

    // Drawer koszyka otwiera się z pozycją
    const drawer = page.getByRole("dialog", { name: "Koszyk" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText("1. Margherita")).toBeVisible();
    await expect(drawer.getByText("Razem")).toBeVisible();

    // Przejdź do checkoutu
    await drawer.getByRole("link", { name: "Przejdź do zamówienia" }).click();
    await expect(page).toHaveURL(/\/zamowienie$/);

    // Formularz: odbiór osobisty + dane kontaktowe + RODO
    await page.getByLabel("Imię").fill("Playwright Test");
    await page.getByLabel("Telefon").fill("600 700 800");
    await page.getByRole("checkbox", { name: /Wyrażam zgodę/ }).check();
    await page
      .getByRole("button", { name: "Zamawiam i płacę przy odbiorze" })
      .click();

    // Potwierdzenie z numerem zamówienia
    await expect(page).toHaveURL(/\/zamowienie\/potwierdzenie\/B-/);
    await expect(
      page.getByRole("heading", { name: "Dziękujemy za zamówienie!" }),
    ).toBeVisible();
    await expect(page.getByText(/B-\d{8}-\d{3}/)).toBeVisible();
  });

  test("płatność online (BLIK) prowadzi przez bramkę i oznacza opłacone", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: /Dodaj do koszyka/ })
      .first()
      .click();
    const dialog = page.getByRole("dialog", { name: /Margherita/ });
    await dialog.getByRole("button", { name: /Dodaj do koszyka · / }).click();

    await page.goto("/zamowienie");
    await page.getByLabel("Imię").fill("Playwright BLIK");
    await page.getByLabel("Telefon").fill("600 700 800");

    // Wybór metody płatności: BLIK
    await page.getByText("BLIK", { exact: true }).click();
    await page.getByRole("checkbox", { name: /Wyrażam zgodę/ }).check();
    await page.getByRole("button", { name: /Zamawiam i płacę online/ }).click();

    // Symulowana bramka płatności
    await expect(page).toHaveURL(/\/zamowienie\/platnosc\/B-/);
    await expect(page.getByText("TRYB TESTOWY")).toBeVisible();
    await page.getByRole("button", { name: /Potwierdzam w aplikacji/ }).click();

    // Potwierdzenie z oznaczeniem opłacenia
    await expect(page).toHaveURL(/\/zamowienie\/potwierdzenie\/B-/);
    await expect(page.getByText("OPŁACONE")).toBeVisible();
  });
});
