import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { Toaster, toast } from "./toast";

describe("Toast", () => {
  afterEach(() => {
    // The notification warehouse is common to the module, otherwise tests affect each other.
    toast.clear();
  });

  it("Shows notification with title and description", async () => {
    render(() => <Toaster />);

    toast({ title: "Saved", description: "The blueberry is updated", variant: "success" });

    expect(await screen.findByText("Saved")).toHaveAttribute("data-slot", "toast-title");
    expect(screen.getByText("The blueberry is updated")).toHaveAttribute("data-slot", "toast-description");

    const card = document.querySelector("[data-slot=toast]");
    expect(card).toHaveAttribute("role", "status");
    expect(card).toHaveAttribute("aria-live", "assertive");
    expect(card).toHaveAttribute("data-variant", "success");
  });

  it("♪ ♪ ♪ ♪ background notice politely ♪", async () => {
    render(() => <Toaster />);

    toast({ title: "Index updated", priority: "low" });

    await screen.findByText("Index updated");
    expect(document.querySelector("[data-slot=toast]")).toHaveAttribute("aria-live", "polite");
  });

  it("Closes with an accessible name button", async () => {
    render(() => <Toaster />);

    toast({ title: "Deleted" });
    await screen.findByText("Deleted");

    fireEvent.click(screen.getByRole("button", { name: "Close notice" }));

    await waitFor(() => expect(screen.queryByText("Deleted")).toBeNull());
  });

  it("Closes on Escape", async () => {
    render(() => <Toaster />);

    toast({ title: "Blackberries" });
    const title = await screen.findByText("Blackberries");
    const card = title.closest("[data-slot=toast]");
    expect(card).not.toBeNull();

    fireEvent.keyDown(card as Element, { key: "Escape" });

    await waitFor(() => expect(screen.queryByText("Blackberries")).toBeNull());
  });

  it("allows the notice to be closed on id", async () => {
    render(() => <Toaster />);

    const id = toast({ title: "Temporary" });
    await screen.findByText("Temporary");

    toast.dismiss(id);

    await waitFor(() => expect(screen.queryByText("Temporary")).toBeNull());
  });

  it("Paints his container and is redefined by the class outside", () => {
    render(() => <Toaster class="custom-toaster" label="System messages" />);

    const toaster = screen.getByRole("region", { name: "System messages" });
    expect(toaster).toHaveAttribute("data-slot", "toaster");
    expect(toaster.className).toContain("custom-toaster");
    expect(toaster.className).toContain("fixed");
  });

  it("does not show notice without call to the front", () => {
    render(() => <Toaster />);

    expect(document.querySelector("[data-slot=toast]")).toBeNull();
  });

  it("Supports his icon and renounces it", async () => {
    render(() => <Toaster />);

    toast({ title: "Without iconic", icon: null });
    await screen.findByText("Without iconic");

    expect(document.querySelector("[data-slot=toast-icon]")).toBeNull();
  });

  it("Refends action and re-signs the closing button", async () => {
    render(() => <Toaster />);

    toast({
      title: "Letter sent",
      action: <button type="button">Cancel</button>,
      closeLabel: "Close notification",
    });

    await screen.findByText("Letter sent");

    const actionSlot = document.querySelector("[data-slot=toast-action]");
    expect(actionSlot).not.toBeNull();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close notification" })).toHaveAttribute(
      "data-slot",
      "toast-close",
    );
  });

  it("hides the timer notice, but does not touch the person", async () => {
    render(() => <Toaster />);

    toast({ title: "Disappeared", duration: 40 });
    await screen.findByText("Disappeared");
    await waitFor(() => expect(screen.queryByText("Disappeared")).toBeNull(), { timeout: 2000 });

    toast({ title: "Stays", duration: 40, persistent: true });
    await screen.findByText("Stays");
    await new Promise((resolve) => setTimeout(resolve, 120));

    expect(screen.getByText("Stays")).toBeInTheDocument();
  });
});
