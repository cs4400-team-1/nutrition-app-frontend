import { test, expect} from '@playwright/test';

test.describe('Non-functional Performance Requirements', () => {
    // Webpage should load within 10 seconds or less.
    test('Page load timing using Navigation Timing API', async ({page}) => {
        // Navigate to the home page and await until the network connections is stable. 
        await page.goto('http://localhost:5173');

        // Measure exact browser load event duration via DOM API
        const loadDuration = await page.evaluate(() => {
            const [timing] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
            return (timing.loadEventEnd - timing.loadEventStart) / 1000;
        });

        // Assert that the load time does no exceed 10 seconds
        expect(loadDuration).toBeLessThanOrEqual(10);
    });

    test('Profile API returns data within 1500ms', async ({request}) => {
        const start = performance.now();
        const response = await request.get('http://localhost:5173/Calculator');
        const duration = performance.now() - start;

        expect(response.ok()).toBeTruthy();
        expect(duration).toBeLessThanOrEqual(1500);
    });
});