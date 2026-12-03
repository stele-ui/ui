import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

/** Kobalte hangs the listener pointdown on the document via SetTimeout(0). */
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("AlertDialog", () => {
  it("renders aertdialog with name and description", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Do you want to delete the file?</AlertDialogTitle>
            <AlertDialogDescription>The file will disappear irrecoverably.</AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const dialog = await screen.findByRole("alertdialog", { name: "Do you want to delete the file?" });

    expect(dialog).toHaveAttribute("data-slot", "alert-dialog-content");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("The file will disappear irrecoverably.");
  });

  it("Closes only by choice of action", async () => {
    render(() => (
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Do you want to delete the file?</AlertDialogTitle>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await screen.findByRole("alertdialog", { name: "Do you want to delete the file?" });

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("Doesn’t close by the click by the side", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Decision required</AlertDialogTitle>
          <AlertDialogFooter>
            <AlertDialogAction>I see</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    await screen.findByRole("alertdialog", { name: "Decision required" });
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]');
    expect(overlay).not.toBeNull();

    await nextTick();
    fireEvent.pointerDown(overlay as Element);
    await nextTick();

    expect(screen.getByRole("alertdialog", { name: "Decision required" })).toBeInTheDocument();
  });

  it("Closes on Escape", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Escape</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    ));

    await screen.findByRole("alertdialog", { name: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("causes onClic action before closing", async () => {
    const onClick = vi.fn();
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Confirmation</AlertDialogTitle>
          <AlertDialogFooter>
            <AlertDialogAction onClick={onClick}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    fireEvent.click(await screen.findByRole("button", { name: "Confirm" }));

    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent class="custom-alert" data-testid="alert">
          <AlertDialogTitle>Classes</AlertDialogTitle>
          <AlertDialogFooter class="custom-footer">
            <AlertDialogCancel>Okay</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const alert = await screen.findByTestId("alert");
    expect(alert.className).toContain("custom-alert");
    expect(alert.className).toContain("shadow-overlay");
    expect(document.querySelector('[data-slot="alert-dialog-footer"]')?.className).toContain(
      "custom-footer",
    );
  });

  it("shows the medallion to the icon", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia data-testid="media" class="custom-media">
              <span aria-hidden="true">!</span>
            </AlertDialogMedia>
            <AlertDialogTitle>Do you want to delete the project?</AlertDialogTitle>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const media = await screen.findByTestId("media");
    expect(media).toHaveAttribute("data-slot", "alert-dialog-media");
    expect(media.className).toContain("bg-muted");
    expect(media.className).toContain("custom-media");
    // The medallion does not break the available name of the dialogue from the title.
    expect(await screen.findByRole("alertdialog", { name: "Do you want to delete the project?" })).toBeInTheDocument();
  });

  it("supports the size of the size='sm' And it’s data-size", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent size="sm" data-testid="small-alert">
          <AlertDialogTitle>Compact Dialogue</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const alert = await screen.findByTestId("small-alert");
    expect(alert).toHaveAttribute("data-size", "sm");
    expect(alert.className).toContain("sm:max-w-sm");
    expect(alert.className).not.toContain("sm:max-w-lg");
  });
});
