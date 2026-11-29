import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Inbox } from "lucide-solid";
import { Empty } from "./empty";

describe("Empty", () => {
  it("без пропсов показывает осмысленный текст, а не заглушку", () => {
    render(() => <Empty />);

    const empty = screen.getByText("Пока ничего нет").closest("[data-slot=empty]");
    expect(empty).toHaveAttribute("data-slot", "empty");
    expect(screen.getByText(/Как только появятся данные/)).toBeInTheDocument();
  });

  it("молчит для скринридера, пока не попросили озвучить", () => {
    render(() => <Empty title="Статичная пустота" />);

    // Статичный блок — часть разметки, а не live-region: иначе страница
    // с четырьмя пустыми состояниями озвучит все четыре сразу.
    expect(screen.getByText("Статичная пустота").closest("[data-slot=empty]")).not.toHaveAttribute(
      "role",
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("с announce объявляет состояние как status", () => {
    render(() => <Empty announce title="Заявок пока нет" />);

    expect(screen.getByRole("status")).toHaveAttribute("data-slot", "empty");
  });

  it("позволяет задать роль вручную и она сильнее announce", () => {
    render(() => <Empty announce role="note" aria-label="Пустой список" />);

    expect(screen.getByRole("note", { name: "Пустой список" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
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

    const empty = screen.getByText("Пусто").closest("[data-slot=empty]");
    expect(empty?.className).toContain("py-8");
    expect(empty?.className).toContain("custom-empty");
  });

  it("держит пояснение без отступов абзаца — типографика страницы его не сдвигает", () => {
    render(() => <Empty title="Заявок пока нет" description="Отправьте первую заявку." />);

    // Пояснение — это `<p>`: без `m-0` оно ловит `margin-block` из prose-стилей
    // страницы-хозяина и отрывается от заголовка.
    expect(screen.getByText("Отправьте первую заявку.").className).toContain("m-0");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Empty data-testid="empty" aria-label="Пустой список" />);

    expect(screen.getByTestId("empty")).toHaveAttribute("aria-label", "Пустой список");
  });
});
