import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup, AvatarGroupCount } from "./avatar";

describe("Avatar", () => {
  it("renders the image with an accessible name", () => {
    render(() => <Avatar src="/ada.png" alt="Ada Lovelace" />);

    const image = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(image).toHaveAttribute("data-slot", "avatar-image");
    expect(image).toHaveAttribute("src", "/ada.png");
  });

  it("Shows initials when no image is available", () => {
    const { container } = render(() => <Avatar alt="Anna Petrov" />);

    expect(screen.getByText("AP")).toHaveAttribute("data-slot", "avatar-fallback");
    expect(container.querySelector("[data-slot=avatar-image]")).toBeNull();
  });

  it("falls into initials if the image has not been loaded and drops the error when changing src", () => {
    const [src, setSrc] = createSignal("/broken.png");
    render(() => <Avatar src={src()} alt="Ivan Sergeyev" />);

    fireEvent.error(screen.getByRole("img", { name: "Ivan Sergeyev" }));
    expect(screen.getByText("IS")).toHaveAttribute("data-slot", "avatar-fallback");

    setSrc("/fixed.png");
    const recovered = screen.getByRole("img", { name: "Ivan Sergeyev" });
    expect(recovered).toHaveAttribute("data-slot", "avatar-image");
    expect(recovered).toHaveAttribute("src", "/fixed.png");
  });

  it("Slide data-size and adjust the size of the AvatarGroupCount to be", () => {
    const { container } = render(() => (
      <AvatarGroup>
        <Avatar size="sm" alt="Anna Petrov" />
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

  it("Signed status by text, not just color", () => {
    render(() => <Avatar alt="Peter" status="busy" />);

    const status = screen.getByText("busy");
    expect(status).toBeInTheDocument();
    expect(status.closest("[data-slot=avatar-status]")).toHaveAttribute("data-status", "busy");
  });

  it("Fixes group avatars with a shift", () => {
    const { container } = render(() => (
      <AvatarGroup aria-label="Members">
        <Avatar alt="Anna Petrov" />
        <Avatar alt="Ivan Sergeyev" />
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    ));

    const group = container.querySelector("[data-slot=avatar-group]");
    expect(group?.className).toContain("-space-x-2");
    expect(screen.getByText("+3")).toHaveAttribute("data-slot", "avatar-group-count");
    expect(container.querySelectorAll("[data-slot=avatar]")).toHaveLength(2);
  });

  it("He takes classes outside", () => {
    const { container } = render(() => (
      <Avatar class="custom" alt="Test" data-testid="avatar" />
    ));

    const avatar = container.querySelector("[data-slot=avatar]");
    expect(avatar?.className).toContain("custom");
    expect(screen.getByTestId("avatar")).toHaveAttribute("data-slot", "avatar");
  });

  it("Folback has an accessible name from `alt`, rather than “IP“", () => {
    // Initials — Graphs: Without a name, without a picture, would be for
    // screen reader, nameless void (icons inside) `role="img"` (See also “No Read“.
    render(() => <Avatar alt="Ivan Petrov" />);

    const fallback = screen.getByRole("img", { name: "Ivan Petrov" });
    expect(fallback).toHaveAttribute("data-slot", "avatar-fallback");
    expect(screen.getByText("IP")).toBe(fallback);
  });

  it("without `alt` Folback calls himself initials", () => {
    render(() => <Avatar fallback="AP" />);

    expect(screen.getByRole("img", { name: "AP" })).toHaveAttribute("data-slot", "avatar-fallback");
  });
});
