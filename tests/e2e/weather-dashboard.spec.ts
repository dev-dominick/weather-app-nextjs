import { expect, test, type Page } from "@playwright/test";

async function mockWeatherApis(page: Page) {
  await page.route("https://geocoding-api.open-meteo.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        results: [
          {
            id: 2643743,
            name: "London",
            admin1: "England",
            country: "United Kingdom",
            latitude: 51.5,
            longitude: -0.12,
          },
          {
            id: 6058560,
            name: "London",
            admin1: "Ontario",
            country: "Canada",
            latitude: 42.9834,
            longitude: -81.233,
          },
        ],
      }),
    });
  });

  await page.route("https://api.open-meteo.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        timezone: "Europe/London",
        timezone_abbreviation: "GMT",
        current: {
          time: "2026-11-04T10:00",
          temperature_2m: 54,
          relative_humidity_2m: 62,
          apparent_temperature: 52,
          weather_code: 2,
          is_day: 1,
          wind_speed_10m: 10,
          wind_direction_10m: 260,
        },
        hourly: {
          time: Array.from({ length: 24 }, (_, i) => `2026-11-04T${String(i).padStart(2, "0")}:00`),
          temperature_2m: Array.from({ length: 24 }, (_, i) => 50 + (i % 4)),
          weather_code: Array.from({ length: 24 }, () => 2),
          precipitation_probability: Array.from({ length: 24 }, () => 20),
          is_day: Array.from({ length: 24 }, () => 1),
        },
        daily: {
          time: Array.from({ length: 10 }, (_, i) => `2026-11-${String(i + 4).padStart(2, "0")}`),
          weather_code: Array.from({ length: 10 }, () => 3),
          temperature_2m_min: Array.from({ length: 10 }, () => 43),
          temperature_2m_max: Array.from({ length: 10 }, () => 61),
          precipitation_probability_max: Array.from({ length: 10 }, () => 30),
          uv_index_max: Array.from({ length: 10 }, () => 3),
          sunrise: Array.from({ length: 10 }, () => "2026-11-04T06:45"),
          sunset: Array.from({ length: 10 }, () => "2026-11-04T17:11"),
          daylight_duration: Array.from({ length: 10 }, () => 37200),
        },
      }),
    });
  });

  await page.route("https://air-quality-api.open-meteo.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        hourly: {
          us_aqi: [42],
          pm2_5: [11],
          pm10: [18],
          ozone: [63],
        },
      }),
    });
  });
}

test("renders desktop dashboard and supports keyboard search selection", async ({ page }) => {
  await mockWeatherApis(page);
  await page.goto("/");
  await expect(page.getByText("Hourly forecast")).toBeVisible();
  await expect(page.getByText("10-day forecast")).toBeVisible();
  await expect(page.getByText("Weather for Chicago, Illinois, United States")).toBeVisible();

  const input = page.locator('input[role="combobox"]:visible').first();
  await input.fill("London");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeHidden();

  await expect(page.getByText("Weather for London, England, United Kingdom")).toBeVisible();
  await expect(page.getByText("42 AQI")).toBeVisible();
});

test("mobile keeps hero visible and avoids page horizontal scroll", async ({ page }) => {
  await mockWeatherApis(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByText("Weather for Chicago, Illinois, United States")).toBeVisible();
  await expect(page.getByText("Hourly forecast")).toBeVisible();
  await expect(page.locator('input[role="combobox"]:visible').first()).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  });
  expect(hasHorizontalOverflow).toBe(false);
});

test("opens, inspects and dismisses an interactive detail panel", async ({ page }) => {
  await mockWeatherApis(page);
  await page.goto("/");

  await page.getByRole("button", { name: "Open temperature details" }).click();
  await expect(page.getByRole("dialog", { name: "Temperature" })).toBeVisible();
  await expect(page.getByText("Temperature", { exact: true }).last()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Temperature" })).toBeHidden();
});

test("opens daily detail and changes selected day", async ({ page }) => {
  await mockWeatherApis(page);
  await page.goto("/");

  await page.getByRole("button", { name: "Open daily forecast details" }).click();
  const dialog = page.getByRole("dialog", { name: "Daily forecast" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Fri" }).nth(1).click();
  await expect(dialog.getByRole("button", { name: "Fri" }).nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Close Daily forecast details" }).click();
  await expect(page.getByRole("dialog", { name: "Daily forecast" })).toBeHidden();
});

test("keeps search popover above content and dismisses correctly", async ({ page }) => {
  await mockWeatherApis(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const input = page.locator('input[role="combobox"]').first();
  await input.fill("London");
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();

  const layering = await page.evaluate(() => {
    const listboxElement = document.querySelector('[role="listbox"]') as HTMLElement | null;
    if (!listboxElement) return null;
    const listboxRect = listboxElement.getBoundingClientRect();

    return {
      parentTag: listboxElement.parentElement?.tagName,
      position: window.getComputedStyle(listboxElement).position,
      zIndex: window.getComputedStyle(listboxElement).zIndex,
      insideViewport:
        listboxRect.top >= 0 &&
        listboxRect.left >= 0 &&
        listboxRect.right <= window.innerWidth &&
        listboxRect.bottom <= window.innerHeight,
    };
  });

  expect(layering).not.toBeNull();
  expect(layering?.parentTag).toBe("BODY");
  expect(layering?.position).toBe("fixed");
  expect(layering?.zIndex).not.toBe("auto");
  expect(layering?.insideViewport).toBe(true);

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();

  await input.clear();
  await input.fill("London");
  await expect(listbox).toBeVisible();
  await page.mouse.click(10, 10);
  await expect(listbox).toBeHidden();
});

test("does not show stale city suggestions during rapid typing", async ({ page }) => {
  await page.route("https://geocoding-api.open-meteo.com/**", async (route) => {
    const url = new URL(route.request().url());
    const query = url.searchParams.get("name");
    if (query === "Lo") {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ results: [{ id: 1, name: "Lodz", admin1: "Lodz Voivodeship", country: "Poland", latitude: 51.76, longitude: 19.46 }] }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ results: [{ id: 2, name: "London", admin1: "England", country: "United Kingdom", latitude: 51.5, longitude: -0.12 }] }),
    });
  });
  await page.route("https://api.open-meteo.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        timezone: "Europe/London",
        timezone_abbreviation: "GMT",
        current: {
          time: "2026-11-04T10:00",
          temperature_2m: 54,
          relative_humidity_2m: 62,
          apparent_temperature: 52,
          weather_code: 2,
          is_day: 1,
          wind_speed_10m: 10,
          wind_direction_10m: 260,
        },
        hourly: {
          time: Array.from({ length: 24 }, (_, i) => `2026-11-04T${String(i).padStart(2, "0")}:00`),
          temperature_2m: Array.from({ length: 24 }, (_, i) => 50 + (i % 4)),
          weather_code: Array.from({ length: 24 }, () => 2),
          precipitation_probability: Array.from({ length: 24 }, () => 20),
          is_day: Array.from({ length: 24 }, () => 1),
        },
        daily: {
          time: Array.from({ length: 10 }, (_, i) => `2026-11-${String(i + 4).padStart(2, "0")}`),
          weather_code: Array.from({ length: 10 }, () => 3),
          temperature_2m_min: Array.from({ length: 10 }, () => 43),
          temperature_2m_max: Array.from({ length: 10 }, () => 61),
          precipitation_probability_max: Array.from({ length: 10 }, () => 30),
          uv_index_max: Array.from({ length: 10 }, () => 3),
          sunrise: Array.from({ length: 10 }, () => "2026-11-04T06:45"),
          sunset: Array.from({ length: 10 }, () => "2026-11-04T17:11"),
          daylight_duration: Array.from({ length: 10 }, () => 37200),
        },
      }),
    });
  });
  await page.route("https://air-quality-api.open-meteo.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ hourly: { us_aqi: [42], pm2_5: [11], pm10: [18], ozone: [63] } }),
    });
  });

  await page.goto("/");
  const input = page.locator('input[role="combobox"]').first();
  await input.fill("Lo");
  await input.fill("Lon");
  await expect(page.getByRole("option", { name: "London, England, United Kingdom" })).toBeVisible();
  await expect(page.getByRole("option", { name: "Lodz, Lodz Voivodeship, Poland" })).toHaveCount(0);
});

test("keeps search inactive while detail dialog is open", async ({ page }) => {
  await mockWeatherApis(page);
  await page.goto("/");

  await page.getByRole("button", { name: "Open temperature details" }).click();
  await expect(page.getByRole("dialog", { name: "Temperature" })).toBeVisible();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Temperature" })).toBeHidden();
});
