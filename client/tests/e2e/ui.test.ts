import { expect, test } from "@playwright/test";

// Shorthand variable for enabling exact matching
const exact = true;

test("test", async ({ page }) => {
  await page.goto("/");

  // Test Home Page (Public Route)
  await expect(page.getByText("Waves Music Player", { exact })).toBeVisible();

  // Test Home Page (Private Route)
  await page.goto("/?test=true");

  await expect(
    page.getByText("Waves Music Player", { exact }),
  ).not.toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Empty playlist. Go ahead and add some tracks!",
      exact,
    }),
  ).toBeVisible();
});
