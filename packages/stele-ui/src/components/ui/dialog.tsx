import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { Dialog as KobalteDialog, useDialogContext } from "@kobalte/core/dialog";
import { X } from "lucide-solid";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Stele UI dialog is a video window on Kobalte Dialog: Focus-Trape, Open
 * External content from the screenriders, re-focused trigger, closing
 * Escape and a click for subterfuge.
 *
 * Appearance: `bg-popover`, hailine border, radius 6px and only
 * A shadow allowed for model `shadow-overlay`The remaining layers of the library are not shadows
 * They’re using it.
 *
 * @example
 * ```tsx
 * <Dialog>
 *   <DialogTrigger>Delete</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Do you want to delete the file?</DialogTitle>
 *       <DialogDescription>The action is irreversible.</DialogDescription>
 *     </DialogHeader>
 *     <DialogFooter>
 *       <DialogClose>Cancel</DialogClose>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */

/** The root of the dialogue. `open` / `defaultOpen` / `onOpenChange`, `modal` - from Kobalte. */
export const Dialog = KobalteDialog;
export type DialogProps = ComponentProps<typeof Dialog>;

/** Portal at `document.body`: His DOM is not created, it’s needed to get out of stacking cottage. */
export const DialogPortal = KobalteDialog.Portal;

/** The only element of the library with `bg-overlay`. */
export function DialogOverlay(props: ComponentProps<typeof KobalteDialog.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Overlay
      data-slot="dialog-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay",
        // The only thing that comes out is transparency: the theme is out
        // Spatial changes, but the change in transparency leaves.
        "transition-opacity duration-base starting:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

const dialogContentVariants = cva(
  "fixed left-1/2 top-1/2 z-(--z-overlay) grid w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4",
  {
    variants: {
      size: {
        default: "max-w-lg",
        medium: "max-w-2xl",
        wide: "max-w-5xl",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type DialogContentProps = ComponentProps<typeof KobalteDialog.Content> &
  VariantProps<typeof dialogContentVariants> & {
    /** The cross in the right upper corner. The default is that the module must have a clear exit. */
    showCloseButton?: boolean;
  };

/**
 * The contents of the dialogue, together with the portal and substrate: `<DialogPortal>` and
 * `<DialogOverlay>` In the inside, so you don’t need them in the user’s mark.
 */
export function DialogContent(props: DialogContentProps) {
  const [local, rest] = splitProps(props, ["class", "children", "size", "showCloseButton"]);
  const context = useDialogContext();
  const size = () => local.size ?? "default";

  return (
    <KobalteDialog.Portal>
      <DialogOverlay />
      <KobalteDialog.Content
        data-slot="dialog-content"
        data-size={size()}
        // Kobalte hides external content through aria-hidden and aria-modal does not put--
        // We add ourselves, otherwise the mode is not announced.
        aria-modal={context.modal() ? "true" : undefined}
        class={cn(
          dialogContentVariants({ size: size() }),
          "max-h-[calc(100dvh-2rem)] overflow-y-auto",
          "rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-overlay",
          "transition-opacity duration-base starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
        <Show when={local.showCloseButton ?? true}>
          <DialogClose
            aria-label="Close"
            variant="ghost"
            size="icon-sm"
            class="absolute right-2 top-2"
          >
            <X aria-hidden="true" />
          </DialogClose>
        </Show>
      </KobalteDialog.Content>
    </KobalteDialog.Portal>
  );
}

export type DialogTriggerProps = ComponentProps<typeof KobalteDialog.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** The dialog button is stylized by options `buttonVariants`. */
export function DialogTrigger(props: DialogTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteDialog.Trigger
      data-slot="dialog-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DialogCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Call before closing. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/**
 * The button closing the dialog, returning the focus to the trigger makes Kobalte.
 *
 * My button instead of my own `Dialog.CloseButton`: Primitive always squeezes
 * `aria-label`, and that would have made the text “Cancell“ sound like “Dismiss“.
 */
export function DialogClose(props: DialogCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = useDialogContext();

  return (
    <button
      data-slot="dialog-close"
      type="button"
      // The name only needs to be a icon without text: the obvious aria-label and the text of the button is more of a priority.
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Close" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/** Head: Heading and description. */
export function DialogHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="dialog-header"
      class={cn("flex flex-col gap-1.5 pr-8 text-left", local.class)}
      {...rest}
    />
  );
}

export type DialogFooterProps = ComponentProps<"div"> & {
  /** The lock button in the basement. The default is off. */
  showCloseButton?: boolean;
};

/** Basement: Dialogue actions aligned to the right. */
export function DialogFooter(props: DialogFooterProps) {
  const [local, rest] = splitProps(props, ["class", "children", "showCloseButton"]);

  return (
    <div
      data-slot="dialog-footer"
      class={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    >
      {local.children}
      <Show when={local.showCloseButton ?? false}>
        <DialogClose>Close</DialogClose>
      </Show>
    </div>
  );
}

/** The title of the dialogue. Kobalte links it to the contents via `aria-labelledby`. */
export function DialogTitle(props: ComponentProps<typeof KobalteDialog.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Title
      data-slot="dialog-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/**
 * Dialogue description: Connected via `aria-describedby`If there is no description,
 * Please pass `aria-describedby={undefined}` in `DialogContent`.
 */
export function DialogDescription(props: ComponentProps<typeof KobalteDialog.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Description
      data-slot="dialog-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
