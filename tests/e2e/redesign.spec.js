const { test, expect } = require('@playwright/test');

test.describe('Nocturne redesign', () => {
    test.beforeEach(async ({ page }) => {
        test.setTimeout(60000);
        await page.addInitScript(() => localStorage.setItem('3am_visited', 'true'));
        await page.goto('http://localhost:3000');
        // The ghost overlay auto-appears for ~10s and intercepts pointer events — dismiss it
        const ghost = page.locator('#ghost-overlay.active');
        if (await ghost.count()) {
            await ghost.click({ timeout: 5000 }).catch(() => {});
            await ghost.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        }
    });

    test('theme toggle switches theme and persists across reload', async ({ page }) => {
        // Default is transmission
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'transmission');

        const toggle = page.locator('#theme-toggle');
        await toggle.click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'notes');
        expect(await page.evaluate(() => localStorage.getItem('3am-theme'))).toBe('notes');

        // Persists across reload
        await page.reload();
        const ghost2 = page.locator('#ghost-overlay.active');
        if (await ghost2.count()) {
            await ghost2.click({ timeout: 5000 }).catch(() => {});
        }
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'notes');

        // Toggle back
        await page.locator('#theme-toggle').click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'transmission');
        expect(await page.evaluate(() => localStorage.getItem('3am-theme'))).toBe('transmission');
    });

    test('notes theme renders taped-note feed without horizontal scroll', async ({ page }) => {
        await page.evaluate(() => localStorage.setItem('3am-theme', 'notes'));
        await page.reload();
        const ghost3 = page.locator('#ghost-overlay.active');
        if (await ghost3.count()) {
            await ghost3.click({ timeout: 5000 }).catch(() => {});
        }

        const overflow = await page.evaluate(() =>
            document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(0);
    });

    test('share as receipt generates a PNG download', async ({ page }) => {
        await page.locator('#bypass-btn').click({ timeout: 5000 }).catch(() => {});
        await page.waitForSelector('#open-screen', { state: 'visible', timeout: 10000 });

        await page.locator('#post-input').fill('receipt e2e post');
        await page.locator('#post-button').click();
        await page.waitForSelector('.post-card', { timeout: 10000 });

        const card = page.locator('.post-card').first();
        await card.locator('.post-menu-btn').click();
        await expect(page.locator('.post-menu-item', { hasText: 'receipt' })).toBeVisible();

        const downloadPromise = page.waitForEvent('download', { timeout: 30000 });
        await page.locator('.post-menu-item', { hasText: 'receipt' }).click();
        const download = await downloadPromise;
        expect(download.suggestedFilename()).toContain('.png');
    });
});
