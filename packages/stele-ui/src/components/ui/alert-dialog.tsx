import { splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { AlertDialog as KobalteAlertDialog } from "@kobalte/core/alert-dialog";
import { useDialogContext } from "@kobalte/core/dialog";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Alert Dialog Stele UI is a dialogue that interrupts user and requires
 * solutions: it does not close by click, but the role `alertdialog` Makes you
 * The screenr read it immediately.
 *
 * The conduct and the kind will inherit from `dialog`; only different response to
 * External events — the substrate does not close the window; there is only an exit through
 * `AlertDialogAction` / `AlertDialogCancel` or `Escape`.
 *
 * @example
 * ```tsx
 * <AlertDialog>
 *   <AlertDialogTrigger>Delete</AlertDialogTrigger>
 *   <AlertDialogContent>
 *     <AlertDialogHeader>
 *       <AlertDialogTitle>Do you want to delete the file?</AlertDialogTitle>
 *       <AlertDialogDescription>The file will disappear irrecoverably.</AlertDialogDescription>
 *     </AlertDialogHeader>
 *     <AlertDialogFooter>
 *       <AlertDialogCancel>Cancel</AlertDialogCancel>
 *       <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 * </AlertDialog>
 * ```
 */

/** The root of the warning dialogue: the same props as the one used in the test `Dialog`. */
export const AlertDialog = KobalteAlertDialog;
export type AlertDialogProps = ComponentProps<typeof AlertDialog>;

/** Portal at `document.body`. */
export const AlertDialogPortal = KobalteAlertDialog.Portal;

/** The blackout under the dialogue. */
export function AlertDialogOverlay(props: ComponentProps<typeof KobalteAlertDialog.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteAlertDialog.Overlay
      data-slot="alert-dialog-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay transition-opacity duration-base starting:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type AlertDialogContentProps = ComponentProps<typeof KobalteAlertDialog.Content> & {
  /** Panel size: standard (`sm:max-w-lg`) c) or compact (c(`sm:max-w-sm`). */
  size?: "default" | "sm";
};

/** The contents with the portal and the substrate. The clicks don’t close the window by. */
export function AlertDialogContent(props: AlertDialogContentProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "children",
    "size",
    "onInteractOutside",
    "onPointerDownOutside",
  ]);
  const context = useDialogContext();

  return (
    <KobalteAlertDialog.Portal>
      <AlertDialogOverlay />
      <KobalteAlertDialog.Content
        data-slot="alert-dialog-content"
        data-size={local.size ?? "default"}
        aria-modal={context.modal() ? "true" : undefined}
        // The external events of Kobalte turn into a closure; for an allert-dialogue, this is
        // prohibited, so we always go with them -- the user handler
        // It’s still called.
        onPointerDownOutside={(event) => {
          local.onPointerDownOutside?.(event);
          event.preventDefault();
        }}
        onInteractOutside={(event) => {
          local.onInteractOutside?.(event);
          event.preventDefault();
        }}
        class={cn(
          "fixed left-1/2 top-1/2 z-(--z-overlay) grid w-full -translate-x-1/2 -translate-y-1/2 gap-4",
          // The field on the 16px screen is not sticking to the edges.
          "max-w-[calc(100%-2rem)]",
          local.size === "sm" ? "sm:max-w-sm" : "sm:max-w-lg",
          "rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-overlay",
          "transition-opacity duration-base starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobalteAlertDialog.Content>
    </KobalteAlertDialog.Portal>
  );
}

export type AlertDialogTriggerProps = ComponentProps<typeof KobalteAlertDialog.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** A button opening a warning dialogue. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteAlertDialog.Trigger
      data-slot="alert-dialog-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

type AlertDialogButtonProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Call before closing. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/** The general choice button: closes the dialogue and gives the event outside. */
function AlertDialogChoice(
  props: AlertDialogButtonProps & { slot: string; defaultVariant: "outline" | "primary" },
) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "size",
    "onClick",
    "slot",
    "defaultVariant",
  ]);
  const context = useDialogContext();

  return (
    <button
      data-slot={local.slot}
      type="button"
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? local.defaultVariant, size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

export type AlertDialogActionProps = AlertDialogButtonProps;

/**
 * Confirming action: Closes dialogue; Mark dangerous actions
 * `variant="destructive"`.
 */
export function AlertDialogAction(props: AlertDialogActionProps) {
  return <AlertDialogChoice slot="alert-dialog-action" defaultVariant="primary" {...props} />;
}

export type AlertDialogCancelProps = AlertDialogButtonProps;

/** Non-action: Closes dialogue without changing anything. */
export function AlertDialogCancel(props: AlertDialogCancelProps) {
  return <AlertDialogChoice slot="alert-dialog-cancel" defaultVariant="outline" {...props} />;
}

export type AlertDialogCloseProps = AlertDialogButtonProps;

/** A neutral closure is for cases where there are no buttons in the basement. */
export function AlertDialogClose(props: AlertDialogCloseProps) {
  return <AlertDialogChoice slot="alert-dialog-close" defaultVariant="outline" {...props} />;
}

/** Head: Heading and description. */
export function AlertDialogHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="alert-dialog-header" class={cn("flex flex-col gap-1.5", local.class)} {...rest} />
  );
}

/** The basement: choice of action. Without it, the alert-dialogue is meaningless. */
export function AlertDialogFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-dialog-footer"
      class={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    />
  );
}

/**
 * The medallion to the icon or the illustration is placed above the title when the dialogue has
 * There’s an eye anchor: removal, warning, withdrawal.
 *
 * The arrays of the standard are saved (in shadcn 64px and icon 32px), but are given to
 * Our scale is 40px and the decorative icon 20px
 * `aria-hidden="true"` - It’s the text of the dialogue, not the picture.
 */
export function AlertDialogMedia(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-dialog-media"
      class={cn(
        "mb-1 inline-flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground",
        "[&_svg:not([class*='size-'])]:size-5",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Heading: a name for dialogue. */
export function AlertDialogTitle(props: ComponentProps<typeof KobalteAlertDialog.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteAlertDialog.Title
      data-slot="alert-dialog-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/** Description: What exactly will happen after confirmation. */
export function AlertDialogDescription(
  props: ComponentProps<typeof KobalteAlertDialog.Description>,
) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteAlertDialog.Description
      data-slot="alert-dialog-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
