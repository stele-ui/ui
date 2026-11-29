import { render, screen } from "@solidjs/testing-library";
import { Copy } from "lucide-solid";
import { describe, expect, it, vi } from "vitest";
import { Bubble } from "./bubble";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageTime,
} from "./message";

describe("Message", () => {
  it("рендерит сообщение пользователя со всеми слотами и доступным именем", () => {
    render(() => (
      <Message role="user">
        <MessageAvatar>Р</MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <MessageAuthor>Вы</MessageAuthor>
            <MessageTime datetime="2026-11-29T12:04:00Z">12:04</MessageTime>
          </MessageHeader>
          <Bubble>Как работает Solid?</Bubble>
        </MessageContent>
      </Message>
    ));

    const message = screen.getByRole("article", { name: "Сообщение пользователя" });
    expect(message).toHaveAttribute("data-slot", "message");
    expect(message).toHaveAttribute("data-role", "user");
    expect(screen.getByText("Вы")).toHaveAttribute("data-slot", "message-author");
    expect(screen.getByText("12:04")).toHaveAttribute("data-slot", "message-time");
    expect(screen.getByText("Как работает Solid?")).toHaveAttribute("data-variant", "filled");
  });

  it("ответ модели прижимает влево и красит поверхностью карточки", () => {
    render(() => (
      <Message role="assistant">
        <MessageContent>
          <Bubble>Solid обновляет DOM точечно</Bubble>
        </MessageContent>
      </Message>
    ));

    const message = screen.getByRole("article", { name: "Сообщение ассистента" });
    expect(message.className).toContain("flex-row");

    const bubble = screen.getByText("Solid обновляет DOM точечно");
    expect(bubble.className).toContain("bg-card");
    expect(bubble.className).toContain("border-border");
  });

  it("вызывает действие и отдаёт состояние оценки через aria-pressed", () => {
    const onCopy = vi.fn();
    render(() => (
      <Message role="assistant">
        <MessageContent>
          <Bubble>Ответ</Bubble>
          <MessageActions>
            <MessageAction aria-label="Копировать" onClick={onCopy}>
              <Copy />
            </MessageAction>
            <MessageAction aria-label="Хороший ответ" pressed />
          </MessageActions>
        </MessageContent>
      </Message>
    ));

    expect(screen.getByRole("group", { name: "Действия с сообщением" })).toBeInTheDocument();

    screen.getByRole("button", { name: "Копировать" }).click();
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Хороший ответ" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Копировать" })).not.toHaveAttribute("aria-pressed");
  });

  it("служебное сообщение помечается ролью system", () => {
    render(() => <Message role="system" data-testid="system" class="custom-class" />);
    const message = screen.getByTestId("system");
    expect(message).toHaveAttribute("data-role", "system");
    expect(message.className).toContain("custom-class");
  });

  it("позволяет переопределить доступное имя и выравнивание", () => {
    render(() => <Message role="user" align="start" aria-label="Ваша реплика" />);
    const message = screen.getByRole("article", { name: "Ваша реплика" });
    expect(message.className).toContain("flex-row");
  });
});
