import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup, AvatarGroupCount } from "./avatar";

describe("Avatar", () => {
  it("рендерит изображение с доступным именем", () => {
    render(() => <Avatar src="/ada.png" alt="Ада Лавлейс" />);

    const image = screen.getByRole("img", { name: "Ада Лавлейс" });
    expect(image).toHaveAttribute("data-slot", "avatar-image");
    expect(image).toHaveAttribute("src", "/ada.png");
  });

  it("показывает инициалы, когда изображения нет", () => {
    const { container } = render(() => <Avatar alt="Анна Петрова" />);

    expect(screen.getByText("АП")).toHaveAttribute("data-slot", "avatar-fallback");
    expect(container.querySelector("[data-slot=avatar-image]")).toBeNull();
  });

  it("падает в инициалы, если изображение не загрузилось", () => {
    render(() => <Avatar src="/broken.png" alt="Иван Сергеев" />);

    fireEvent.error(screen.getByRole("img", { name: "Иван Сергеев" }));

    expect(screen.getByText("ИС")).toHaveAttribute("data-slot", "avatar-fallback");
  });

  it("подписывает статус текстом, а не только цветом", () => {
    render(() => <Avatar alt="Пётр" status="busy" />);

    const status = screen.getByText("занят");
    expect(status).toBeInTheDocument();
    expect(status.closest("[data-slot=avatar-status]")).toHaveAttribute("data-status", "busy");
  });

  it("накладывает аватары группы со сдвигом", () => {
    const { container } = render(() => (
      <AvatarGroup aria-label="Участники">
        <Avatar alt="Анна Петрова" />
        <Avatar alt="Иван Сергеев" />
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    ));

    const group = container.querySelector("[data-slot=avatar-group]");
    expect(group?.className).toContain("-space-x-2");
    expect(screen.getByText("+3")).toHaveAttribute("data-slot", "avatar-group-count");
    expect(container.querySelectorAll("[data-slot=avatar]")).toHaveLength(2);
  });

  it("принимает класс снаружи", () => {
    const { container } = render(() => (
      <Avatar class="custom" alt="Тест" data-testid="avatar" />
    ));

    const avatar = container.querySelector("[data-slot=avatar]");
    expect(avatar?.className).toContain("custom");
    expect(screen.getByTestId("avatar")).toHaveAttribute("data-slot", "avatar");
  });
});
