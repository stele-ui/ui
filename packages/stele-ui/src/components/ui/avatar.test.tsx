import { createSignal } from "solid-js";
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

  it("падает в инициалы, если изображение не загрузилось, и сбрасывает ошибку при смене src", () => {
    const [src, setSrc] = createSignal("/broken.png");
    render(() => <Avatar src={src()} alt="Иван Сергеев" />);

    fireEvent.error(screen.getByRole("img", { name: "Иван Сергеев" }));
    expect(screen.getByText("ИС")).toHaveAttribute("data-slot", "avatar-fallback");

    setSrc("/fixed.png");
    const recovered = screen.getByRole("img", { name: "Иван Сергеев" });
    expect(recovered).toHaveAttribute("data-slot", "avatar-image");
    expect(recovered).toHaveAttribute("src", "/fixed.png");
  });

  it("проставляет data-size и подстраивает размер AvatarGroupCount под группу", () => {
    const { container } = render(() => (
      <AvatarGroup>
        <Avatar size="sm" alt="Анна Петрова" />
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    ));

    const avatar = container.querySelector("[data-slot=avatar]");
    expect(avatar).toHaveAttribute("data-size", "sm");

    const group = container.querySelector("[data-slot=avatar-group]");
    expect(group?.className).toContain("group/avatar-group");

    const count = container.querySelector("[data-slot=avatar-group-count]");
    expect(count?.className).toContain("group-has-data-[size=sm]/avatar-group:size-control-sm");
    expect(count?.className).toContain("group-has-data-[size=lg]/avatar-group:size-control-lg");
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

  it("у фолбэка есть доступное имя из `alt`, а не «ИП»", () => {
    // Инициалы — графика: без имени аватар без картинки был бы для
    // скринридера безымянной пустотой (иконки внутри `role="img"` не читаются).
    render(() => <Avatar alt="Иван Петров" />);

    const fallback = screen.getByRole("img", { name: "Иван Петров" });
    expect(fallback).toHaveAttribute("data-slot", "avatar-fallback");
    expect(screen.getByText("ИП")).toBe(fallback);
  });

  it("без `alt` фолбэк называет себя инициалами", () => {
    render(() => <Avatar fallback="АП" />);

    expect(screen.getByRole("img", { name: "АП" })).toHaveAttribute("data-slot", "avatar-fallback");
  });
});
