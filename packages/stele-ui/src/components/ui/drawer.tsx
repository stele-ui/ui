import { splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
// Corvu only gives the box to the default export--named `Drawer` No, it’s not in the bag.
import CorvuDrawer from "@corvu/drawer";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * BottomShetDialog Stele UI — Lower Panel `@corvu/drawer`: It can be pulled by a mouse and
 * With a finger, she resists (“resin“ and closes with a syringe down
 * The wide screen looks like a model from below: same substrate, shadow
 * `shadow-overlay` And the hairline border that dialogue has.
 *
 * Corvu controls the shift during the drag and closing
 * The panel is hidden until its first dimension `prefers-reduced-motion`
 * The theme removes spatial transitions.
 *
 * @example
 * ```tsx
 * <Drawer>
 *   <DrawerTrigger>The basket</DrawerTrigger>
 *   <DrawerContent>
 *     <DrawerHeader>
 *       <DrawerTitle>The basket</DrawerTitle>
 *     </DrawerHeader>
 *   </DrawerContent>
 * </Drawer>
 * ```
 */

/** Box root: `open`, `initialOpen`, `onOpenChange`, `snapPoints`, `side`. */
export const Drawer = CorvuDrawer;
export type DrawerProps = ComponentProps<typeof Drawer>;

/** Portal at `document.body`. */
export const DrawerPortal = CorvuDrawer.Portal;

export type DrawerTriggerProps = ComponentProps<typeof CorvuDrawer.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** The button opening the box. */
export function DrawerTrigger(props: DrawerTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <CorvuDrawer.Trigger
      data-slot="drawer-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-open:bg-accent data-open:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/** The blackout under the drawer. */
export function DrawerOverlay(props: ComponentProps<typeof CorvuDrawer.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <CorvuDrawer.Overlay
      data-slot="drawer-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay transition-opacity duration-slow ease-out starting:opacity-0",
        // Corvu leaves the dialog open until the panel shift is completed.
        // The substrate must start disappearing at the same time as it.
        "data-closing:opacity-0 data-closed:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DrawerContentProps = ComponentProps<typeof CorvuDrawer.Content>;

/** The contents of the box are with the portal, the substrate and the pen. */
export function DrawerContent(props: DrawerContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <CorvuDrawer.Portal>
      <DrawerOverlay />
      <CorvuDrawer.Content
        data-slot="drawer-content"
        class={cn(
          "group/drawer-content fixed z-(--z-overlay) flex flex-col gap-4 border-border bg-popover p-4 text-popover-foreground shadow-overlay outline-none",
          "data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[calc(100dvh-3rem)] data-[side=bottom]:rounded-t-lg data-[side=bottom]:border-t",
          "data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[calc(100dvh-3rem)] data-[side=top]:rounded-b-lg data-[side=top]:border-b",
          "data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-80 data-[side=left]:max-w-[calc(100vw-3rem)] data-[side=left]:rounded-r-lg data-[side=left]:border-r",
          "data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-80 data-[side=right]:max-w-[calc(100vw-3rem)] data-[side=right]:rounded-l-lg data-[side=right]:border-l",
          // At the first rent, Corvu doesn’t know the size of the panel yet and asks her
          // 0 transform. A separate transfer prevents this leap.
          "data-[side=bottom]:starting:translate-y-full data-[side=top]:starting:-translate-y-full",
          "data-[side=right]:starting:translate-x-full data-[side=left]:starting:-translate-x-full",
          "transition-transform duration-slow ease-out",
          // Corvu plays the closing by `transitionend` And leaves them without him
          // The panel is mounted `prefers-reduced-motion` The subject is out
          // Transform in transitions, so exit is protected by transparency:
          // The subject leaves it on the list of crossings, the event comes up, the box
          // Unmounted with substrate
          // off (set(`motion-reduce:`), And the panel is moving away with a shift like it used to be.
          "data-closing:motion-reduce:opacity-0",
          local.class,
        )}
        {...rest}
      >
        <DrawerHandle />
        {local.children}
      </CorvuDrawer.Content>
    </CorvuDrawer.Portal>
  );
}

/**
 * “Hand“ of drag. Visual clue, not control:
 * You can pull it anywhere in the panel, so we’re hiding it from the screenr.
 */
export function DrawerHandle(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="drawer-handle"
      aria-hidden="true"
      class={cn(
        "mx-auto mt-3 h-1 w-10 shrink-0 rounded-xs bg-border group-data-[side=left]/drawer-content:hidden group-data-[side=right]/drawer-content:hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DrawerCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Call before closing. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/**
 * A button closing the box.
 *
 * My button instead of my own `Drawer.Close`: Corvu is setting up `aria-label="close"`,
 * The text “Close“ would be spoken in English.
 */
export function DrawerClose(props: DrawerCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = CorvuDrawer.useDialogContext();

  return (
    <button
      data-slot="drawer-close"
      type="button"
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Close" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.setOpen(false);
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/** The hat of the box. */
export function DrawerHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="drawer-header" class={cn("flex flex-col gap-1.5 text-left", local.class)} {...rest} />
  );
}

/** Box basement: action pressed to the bottom edge. */
export function DrawerFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="drawer-footer"
      class={cn("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    />
  );
}

/** Box title: The name of the panel is available. */
export function DrawerTitle(props: ComponentProps<typeof CorvuDrawer.Label>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <CorvuDrawer.Label
      data-slot="drawer-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/** Box description. */
export function DrawerDescription(props: ComponentProps<typeof CorvuDrawer.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <CorvuDrawer.Description
      data-slot="drawer-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

// Existing Drawer imports and selections continue to operate through the same primitive.
export const BottomSheetDialog = Drawer;
export const BottomSheetDialogPortal = DrawerPortal;
export const BottomSheetDialogTrigger = DrawerTrigger;
export const BottomSheetDialogOverlay = DrawerOverlay;
export const BottomSheetDialogContent = DrawerContent;
export const BottomSheetDialogHandle = DrawerHandle;
export const BottomSheetDialogClose = DrawerClose;
export const BottomSheetDialogHeader = DrawerHeader;
export const BottomSheetDialogFooter = DrawerFooter;
export const BottomSheetDialogTitle = DrawerTitle;
export const BottomSheetDialogDescription = DrawerDescription;

export type BottomSheetDialogProps = DrawerProps;
export type BottomSheetDialogTriggerProps = DrawerTriggerProps;
export type BottomSheetDialogContentProps = DrawerContentProps;
export type BottomSheetDialogCloseProps = DrawerCloseProps;
