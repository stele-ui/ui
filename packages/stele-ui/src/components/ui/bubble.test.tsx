import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { ThumbsUp } from "lucide-solid";
import { describe, expect, it, vi } from "vitest";
import { Bubble, BubbleAttachments, BubbleContent, BubbleReaction, BubbleReactions } from "./bubble";
import { Message, MessageContent } from "./message";

describe("Bubble", () => {
  it("рендерит реплику с текстом и вариантом по умолчанию", () => {
    render(() => (
      <Bubble>
        <BubbleContent>Собери отчёт за квартал</BubbleContent>
      </Bubble>
    ));

    const bubble = screen.getByText("Собери отчёт за квартал").parentElement;
    expect(bubble).toHaveAttribute("data-slot", "bubble");
    expect(bubble).toHaveAttribute("data-variant", "outline");
    expect(bubble?.className).toContain("rounded-md");
  });

  it("берёт поверхность из роли сообщения", () => {
    render(() => (
      <Message role="user">
        <MessageContent>
          <Bubble>Моя реплика</Bubble>
        </MessageContent>
      </Message>
    ));

    const bubble = screen.getByText("Моя реплика");
    expect(bubble).toHaveAttribute("data-variant", "filled");
    expect(bubble.className).toContain("bg-tag");
  });

  it("поддерживает варианты ghost и filled вне сообщения", () => {
    render(() => (
      <>
        <Bubble variant="ghost" data-testid="ghost">
          Служебная вставка
        </Bubble>
        <Bubble variant="filled" data-testid="filled">
          Реплика
        </Bubble>
      </>
    ));

    expect(screen.getByTestId("ghost").className).toContain("bg-transparent");
    expect(screen.getByTestId("filled").className).toContain("bg-tag");
  });

  it("вкладывает вложения и реакции", () => {
    render(() => (
      <Bubble>
        <BubbleContent>Готово</BubbleContent>
        <BubbleAttachments>
          <span>report.pdf</span>
        </BubbleAttachments>
        <BubbleReactions>
          <BubbleReaction icon={<ThumbsUp />} count={2} aria-label="Полезно" pressed />
        </BubbleReactions>
      </Bubble>
    ));

    expect(screen.getByText("report.pdf").parentElement).toHaveAttribute(
      "data-slot",
      "bubble-attachments",
    );
    expect(screen.getByRole("group", { name: "Реакции" })).toBeInTheDocument();

    const reaction = screen.getByRole("button", { name: "Полезно" });
    expect(reaction).toHaveAttribute("aria-pressed", "true");
    expect(reaction).toHaveTextContent("2");
  });

  it("переключает реакцию по клику", () => {
    const [pressed, setPressed] = createSignal(false);
    render(() => (
      <BubbleReaction
        icon={<ThumbsUp />}
        aria-label="Полезно"
        pressed={pressed()}
        onClick={() => setPressed((value) => !value)}
      />
    ));

    const reaction = screen.getByRole("button", { name: "Полезно" });
    expect(reaction).toHaveAttribute("aria-pressed", "false");
    reaction.click();
    expect(reaction).toHaveAttribute("aria-pressed", "true");
  });

  it("переопределяет класс и пробрасывает атрибуты", () => {
    const onClick = vi.fn();
    render(() => (
      <Bubble class="custom-class" data-testid="bubble" onClick={onClick}>
        Текст
      </Bubble>
    ));

    const bubble = screen.getByTestId("bubble");
    expect(bubble.className).toContain("custom-class");
    bubble.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
