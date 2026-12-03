import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  BottomSheetDialog,
  BottomSheetDialogContent,
  BottomSheetDialogTitle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

describe("Drawer", () => {
  it("renders panel with title and accessible name", async () => {
    render(() => (
      <BottomSheetDialog initialOpen>
        <BottomSheetDialogContent>
          <DrawerHeader>
            <BottomSheetDialogTitle>The basket</BottomSheetDialogTitle>
            <DrawerDescription>Three components ready to be removed.</DrawerDescription>
          </DrawerHeader>
        </BottomSheetDialogContent>
      </BottomSheetDialog>
    ));

    const drawer = await screen.findByRole("dialog", { name: "The basket" });

    expect(drawer).toHaveAttribute("data-slot", "drawer-content");
    expect(drawer.className).toContain("shadow-overlay");
    expect(drawer.className).toContain("transition-transform");
    expect(drawer).toHaveAccessibleDescription("Three components ready to be removed.");
    expect(document.querySelector('[data-slot="drawer-handle"]')).not.toBeNull();
  });

  it("Opens with a trigger and closes with a button", async () => {
    render(() => (
      <Drawer>
        <DrawerTrigger>Open the basket</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>The basket</DrawerTitle>
          <DrawerFooter>
            <DrawerClose>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open the basket" }));
    await screen.findByRole("dialog", { name: "The basket" });

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("substrate closes the box", async () => {
    render(() => (
      <Drawer initialOpen>
        <DrawerContent>
          <DrawerTitle>Substrate</DrawerTitle>
        </DrawerContent>
      </Drawer>
    ));

    await screen.findByRole("dialog", { name: "Substrate" });
    const overlay = document.querySelector('[data-slot="drawer-overlay"]');
    expect(overlay).not.toBeNull();

    fireEvent.pointerDown(overlay as Element, { pointerType: "mouse" });
    fireEvent.pointerUp(overlay as Element, { pointerType: "mouse" });
    fireEvent.click(overlay as Element);

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <Drawer initialOpen>
        <DrawerContent class="custom-drawer" data-testid="drawer">
          <DrawerTitle>Classes</DrawerTitle>
        </DrawerContent>
      </Drawer>
    ));

    const drawer = await screen.findByTestId("drawer");
    expect(drawer.className).toContain("custom-drawer");
    expect(drawer.className).toContain("rounded-t-lg");
  });

  it("Support side sides sideside='left' and side='right' and hides the horizontal pen", async () => {
    render(() => (
      <Drawer initialOpen side="left">
        <DrawerContent data-testid="left-drawer">
          <DrawerTitle>Navigation</DrawerTitle>
        </DrawerContent>
      </Drawer>
    ));

    const leftDrawer = await screen.findByTestId("left-drawer");
    expect(leftDrawer).toHaveAttribute("data-side", "left");
    expect(leftDrawer.className).toContain("data-[side=left]:left-0");
    expect(leftDrawer.className).toContain("data-[side=left]:w-80");

    const handle = document.querySelector('[data-slot="drawer-handle"]');
    expect(handle?.className).toContain("group-data-[side=left]/drawer-content:hidden");
    expect(handle?.className).toContain("group-data-[side=right]/drawer-content:hidden");
  });
});
