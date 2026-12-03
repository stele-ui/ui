import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

/** Kobalte hangs the listener pointerdown on the document via SetTimeout(0), allowing it to work. */
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("Dialog", () => {
  it.each([
    ["default", "max-w-lg"],
    ["medium", "max-w-2xl"],
    ["wide", "max-w-5xl"],
  ] as const)("Applys the dimension %s to the panel", async (size, width) => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent size={size}>
          <DialogTitle>Panel Size</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    const panel = await screen.findByRole("dialog", { name: "Panel Size" });
    expect(panel).toHaveAttribute("data-size", size);
    expect(panel.className).toContain(width);
  });

  it("Rendezvouss the accessible name module from the title", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove File</DialogTitle>
            <DialogDescription>The file will disappear irrecoverably.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Remove File" });

    expect(dialog).toHaveAttribute("data-slot", "dialog-content");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("The file will disappear irrecoverably.");
  });

  it("Opens a trigger and closes with a cross", async () => {
    render(() => (
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Form</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    const trigger = screen.getByRole("button", { name: "Open" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Form" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Returns the focus to the trigger after closing", async () => {
    render(() => (
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Focus</DialogTitle>
          <DialogFooter>
            <DialogClose>I see</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ));

    const trigger = screen.getByRole("button", { name: "Open" });
    fireEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Focus" });

    fireEvent.click(screen.getByRole("button", { name: "I see" }));
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("Closes on Escape", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Escape</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    await screen.findByRole("dialog", { name: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes the click to subtly", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Substrate</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    await screen.findByRole("dialog", { name: "Substrate" });
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    expect(overlay).not.toBeNull();

    await nextTick();
    fireEvent.pointerDown(overlay as Element);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Report a change of status via onopenChange", async () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Dialog onOpenChange={onOpenChange}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Status</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByRole("dialog", { name: "Status" });

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent class="custom-panel" data-testid="panel">
          <DialogHeader class="custom-header">
            <DialogTitle>Classes</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    ));

    const panel = await screen.findByTestId("panel");
    expect(panel.className).toContain("custom-panel");
    expect(panel.className).toContain("shadow-overlay");
    expect(document.querySelector('[data-slot="dialog-header"]')?.className).toContain(
      "custom-header",
    );
  });

  it("Refends the closing button in the basement at the showCloseButton={true}", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Closing cellar</DialogTitle>
          <DialogFooter showCloseButton>
            <button type="button">Save</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ));

    await screen.findByRole("dialog", { name: "Closing cellar" });
    const footer = document.querySelector('[data-slot="dialog-footer"]');
    const closeBtn = screen.getByRole("button", { name: "Close" });
    expect(footer).toContainElement(closeBtn);
    expect(closeBtn).toHaveAttribute("data-slot", "dialog-close");

    fireEvent.click(closeBtn);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
