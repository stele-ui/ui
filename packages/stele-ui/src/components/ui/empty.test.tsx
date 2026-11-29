import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Inbox } from "lucide-solid";
import { Empty } from "./empty";

describe("Empty", () => {
  it("без пропсов показывает осмысленный текст, а не заглушку", () => {
    render(() => <Empty />);

    const empty = screen.getByRole("status");
    expect(empty).toHaveAttribute("data-slot", "empty");
    expect(screen.getByText("Пока ничего нет")).toBeInTheDocument();
    expect(screen.getByText(/Как только появятся данные/)).toBeInTheDocument();
  });

  it("подставляет иконку, заголовок, описание и действие", () => {
    const { container } = render(() => (
      <Empty
        icon={<Inbox />}
        title="Заявок пока нет"
        description="Отправьте первую заявку — она появится здесь."
        action={<button type="button">Создать заявку</button>}
      />
    ));

    expect(screen.getByText("Заявок пока нет")).toHaveAttribute("data-slot", "empty-title");
    expect(screen.getByText("Отправьте первую заявку — она появится здесь.")).toHaveAttribute(
      "data-slot",
      "empty-description",
    );
    expect(container.querySelector("[data-slot=empty-icon]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Создать заявку" })).toBeInTheDocument();
  });

  it("поддерживает компактный размер и переопределение класса", () => {
    render(() => <Empty size="sm" class="custom-empty" title="Пусто" />);

    const empty = screen.getByRole("status");
    expect(empty.className).toContain("py-8");
    expect(empty.className).toContain("custom-empty");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Empty data-testid="empty" aria-label="Пустой список" />);

    expect(screen.getByTestId("empty")).toHaveAttribute("aria-label", "Пустой список");
  });
});
