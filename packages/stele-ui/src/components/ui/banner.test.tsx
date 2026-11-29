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
