import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Megaphone } from "lucide-solid";
import { Banner, BannerDescription, BannerTitle } from "./banner";

describe("Banner", () => {
  it("рендерит плашку-объявление с заголовком, описанием и действием", () => {
    render(() => (
      <Banner
        label="Рекламное место"
        icon={<Megaphone />}
        action={<a href="#ad">Подробнее</a>}
      >
        <BannerTitle>Здесь может быть ваша реклама</BannerTitle>
        <BannerDescription>Формат 970 × 90, без отслеживания.</BannerDescription>
      </Banner>
    ));

    const banner = screen.getByRole("complementary", { name: "Рекламное место" });
    expect(banner).toHaveAttribute("data-slot", "banner");
    expect(banner.className).toContain("bg-banner");
    expect(screen.getByText("Здесь может быть ваша реклама")).toHaveAttribute(
      "data-slot",
      "banner-title",
    );
    expect(screen.getByRole("link", { name: "Подробнее" })).toBeInTheDocument();
  });

  it("закрывается кнопкой и сообщает об этом наружу", () => {
    const onDismiss = vi.fn();
    render(() => (
      <Banner label="Анонс" onDismiss={onDismiss}>
        <BannerTitle>Вышла версия 0.2</BannerTitle>
      </Banner>
    ));

    screen.getByRole("button", { name: "Закрыть объявление" }).click();

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("complementary", { name: "Анонс" })).toBeNull();
  });

  it("не показывает кнопку закрытия, когда плашка не закрывается", () => {
    render(() => (
      <Banner label="Анонс" dismissible={false}>
        <BannerTitle>Обязательное объявление</BannerTitle>
      </Banner>
    ));

    expect(screen.queryByRole("button", { name: "Закрыть объявление" })).toBeNull();
  });

  it("позволяет переопределить подпись кнопки закрытия", () => {
    render(() => (
      <Banner label="Announcement" closeLabel="Dismiss announcement">
        <BannerTitle>Release 0.2</BannerTitle>
      </Banner>
    ));

    expect(screen.getByRole("button", { name: "Dismiss announcement" })).toHaveAttribute(
      "data-slot",
      "banner-close",
    );
  });

  it("прилипает к верху в варианте sticky", () => {
    render(() => (
      <Banner variant="sticky" label="Анонс">
        <BannerTitle>Липкая плашка</BannerTitle>
      </Banner>
    ));

    const banner = screen.getByRole("complementary");
    expect(banner.className).toContain("sticky");
    expect(banner).toHaveAttribute("data-variant", "sticky");
  });

  it("держит иконку у первой строки, а части — без отступов абзаца", () => {
    const { container } = render(() => (
      <Banner label="Анонс" icon={<Megaphone />} action={<a href="#more">Подробнее</a>}>
        <BannerTitle>Stele UI 0.2</BannerTitle>
        <BannerDescription>Обновление без ломающих изменений.</BannerDescription>
      </Banner>
    ));

    // Иконка выравнивается по заголовку, а не по центру двухстрочной плашки.
    expect(container.querySelector("[data-slot=banner-icon]")?.className).toContain("self-start");
    // Плашка переносит действие в узком контейнере, а не выдавливает текст.
    expect(screen.getByRole("complementary").className).toContain("flex-wrap");
    // Части — `<p>`: без `m-0` их сдвигает типографика страницы-хозяина.
    expect(screen.getByText("Stele UI 0.2").className).toContain("m-0");
    expect(screen.getByText("Обновление без ломающих изменений.").className).toContain("m-0");
  });

  it("переопределяется классом снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Banner label="Анонс" class="custom-banner" data-testid="banner">
        <BannerTitle>Текст</BannerTitle>
      </Banner>
    ));

    const banner = screen.getByTestId("banner");
    expect(banner.className).toContain("custom-banner");
    expect(banner).toHaveAttribute("aria-label", "Анонс");
  });
});
