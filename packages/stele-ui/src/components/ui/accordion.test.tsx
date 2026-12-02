import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

function Demo() {
  return (
    <Accordion defaultValue={["a11y"]} collapsible>
      <AccordionItem value="a11y">
        <AccordionHeader>
          <AccordionTrigger>Доступность</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>Клавиатура и ARIA описаны ниже</AccordionContent>
      </AccordionItem>
      <AccordionItem value="api">
        <AccordionHeader>
          <AccordionTrigger>API</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>Таблица пропсов</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe("Accordion", () => {
  it("рендерит секции с заголовками и триггерами", () => {
    render(() => <Demo />);

    expect(screen.getByRole("heading", { level: 3, name: "Доступность" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByText("Клавиатура и ARIA описаны ниже")).toBeInTheDocument();
  });

  it("помечает раскрытую секцию и связанные с ней области", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("button", { name: "Доступность" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls");

    const panel = screen.getByRole("region");
    expect(panel).toHaveAttribute("aria-labelledby", trigger.id);
    expect(panel).toHaveTextContent("Клавиатура и ARIA описаны ниже");

    const inner = screen.getByText("Клавиатура и ARIA описаны ниже");
    expect(inner.className).toContain("pb-4");
  });

  it("вызывает и onChange, и onValueChange при переключении секции", () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();

    render(() => (
      <Accordion defaultValue={["a11y"]} onChange={onChange} onValueChange={onValueChange}>
        <AccordionItem value="a11y">
          <AccordionHeader>
            <AccordionTrigger>Доступность</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Описание</AccordionContent>
        </AccordionItem>
        <AccordionItem value="api">
          <AccordionHeader>
            <AccordionTrigger>API</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Пропсы</AccordionContent>
        </AccordionItem>
      </Accordion>
    ));

    screen.getByRole("button", { name: "API" }).click();

    expect(onChange).toHaveBeenCalledWith(["api"]);
    expect(onValueChange).toHaveBeenCalledWith(["api"]);
  });

  it("переключает секции по клику и закрывает предыдущую", () => {
    render(() => <Demo />);

    screen.getByRole("button", { name: "API" }).click();

    expect(screen.getByRole("button", { name: "API" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Доступность" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    const closed = screen
      .getByText("Клавиатура и ARIA описаны ниже")
      .closest('[data-slot="accordion-content"]');
    expect(closed).toHaveAttribute("inert");
    expect(screen.getByRole("region")).toHaveTextContent("Таблица пропсов");
  });

  it("не раскрывает отключённую секцию", () => {
    render(() => (
      <Accordion>
        <AccordionItem value="locked" disabled>
          <AccordionHeader>
            <AccordionTrigger>Недоступная секция</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Скрыто</AccordionContent>
        </AccordionItem>
      </Accordion>
    ));

    const trigger = screen.getByRole("button", { name: "Недоступная секция" });
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Accordion class="custom" data-testid="accordion" aria-label="Частые вопросы">
        <AccordionItem value="one" class="custom-item">
          <AccordionHeader>
            <AccordionTrigger class="custom-trigger">Вопрос</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Ответ</AccordionContent>
        </AccordionItem>
      </Accordion>
    ));

    expect(screen.getByTestId("accordion").className).toContain("custom");
    expect(screen.getByTestId("accordion")).toHaveAttribute("aria-label", "Частые вопросы");
    expect(screen.getByRole("button", { name: "Вопрос" }).className).toContain("custom-trigger");
  });
});
