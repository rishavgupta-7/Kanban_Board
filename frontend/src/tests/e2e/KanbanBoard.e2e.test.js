import { test, expect } from "@playwright/test";

test.describe("Kanban Board E2E", () => {

  // 🔥 Reset backend before every test
  test.beforeEach(async ({ page, request }) => {
    await request.post("http://localhost:5000/reset");
    await page.goto("/");
  });

  test("User can create a task", async ({ page }) => {
    const taskName = `Task-${Date.now()}`;

    await page.fill('input[placeholder="Task title"]', taskName);
    await page.click("text=Add Task");

    await expect(
      page.locator("strong", { hasText: taskName })
    ).toBeVisible();
  });

  test("User can rename a task", async ({ page }) => {
    const taskName = `Rename-${Date.now()}`;
    const updatedName = `Renamed-${Date.now()}`;

    await page.fill('input[placeholder="Task title"]', taskName);
    await page.click("text=Add Task");

    const taskTitle = page.locator("strong", { hasText: taskName });
    await expect(taskTitle).toBeVisible();

    // Handle rename dialog
    page.once("dialog", dialog => dialog.accept(updatedName));

    // 🔥 Click rename button inside correct card only
    const taskCard = taskTitle.locator("..").locator("..");
    await taskCard.getByRole("button", { name: "✏ Update" }).click();

    await expect(
      page.locator("strong", { hasText: updatedName })
    ).toBeVisible();
  });

  test("User can delete a task", async ({ page }) => {
    const taskName = `Delete-${Date.now()}`;

    await page.fill('input[placeholder="Task title"]', taskName);
    await page.click("text=Add Task");

    const taskTitle = page.locator("strong", { hasText: taskName });
    await expect(taskTitle).toBeVisible();

    // 🔥 Move to exact parent card of this task
    const taskCard = taskTitle.locator("..").locator("..");

    // Click delete inside that card only
    await taskCard.getByRole("button", { name: "🗑 Delete" }).click();

    // Wait for it to disappear completely
    await expect(taskTitle).toBeHidden();
  });

  test("User can change priority", async ({ page }) => {
    const taskName = `Priority-${Date.now()}`;

    await page.fill('input[placeholder="Task title"]', taskName);
    await page.click("text=Add Task");

    const prioritySelect = page.locator("select").first();
    await prioritySelect.selectOption("high");

    await expect(prioritySelect).toHaveValue("high");
  });

  test("User can upload image file", async ({ page }) => {
    const taskName = `Upload-${Date.now()}`;

    await page.fill('input[placeholder="Task title"]', taskName);
    await page.click("text=Add Task");

    const fileInput = page.locator("input[type='file']").first();

    await fileInput.setInputFiles({
      name: "test.png",
      mimeType: "image/png",
      buffer: Buffer.from("dummy content")
    });

    await expect(page.locator("img").first()).toBeVisible();
  });

});
