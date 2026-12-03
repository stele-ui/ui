import { Show, splitProps, type JSX } from "solid-js";
import { Toast as KobalteToast, toaster, type ToastRegionOptions } from "@kobalte/core/toast";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export type ToastVariant = "default" | "success" | "warning" | "destructive";

/**
 * The outside of the notice. It’s an upcoming layer, so it’s the only one here
 * a library’s place where the shadow is appropriate.
 *
 * The icon column is compressed to zero if the icon is not present: notice without icon
 * should not receive an empty step on the left.
 */
export const toastVariants = cva(
  [
    "pointer-events-auto grid w-full grid-cols-[0px_1fr_auto] items-start gap-y-0.5",
    "rounded-md border border-border border-t-2 border-t-(--toast-accent) bg-popover p-3 text-sm text-popover-foreground shadow-popover",
    // Kobalte is waiting for the CSS-images to end before removing the closed card.
    "motion-safe:data-opened:animate-[stele-toast-in_var(--transition-base)_var(--ease-out)_both]",
    "motion-safe:data-closed:animate-[stele-toast-out_var(--transition-base)_var(--ease-out)_both]",
    "data-closed:pointer-events-none",
    "has-[>[data-slot=toast-icon]]:grid-cols-[1rem_1fr_auto]",
    "has-[>[data-slot=toast-icon]]:gap-x-3",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "[--toast-accent:var(--muted-foreground)]",
        success: "[--toast-accent:var(--success)]",
        warning: "[--toast-accent:var(--warning)]",
        destructive: "[--toast-accent:var(--danger)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const TOAST_KEYFRAMES = `
  @keyframes stele-toast-in {
    from { opacity: 0; translate: 0 var(--spacing) }
    to { opacity: 1; translate: 0 0 }
  }
  @keyframes stele-toast-out {
    from { opacity: 1; translate: 0 0 }
    to { opacity: 0; translate: 0 var(--spacing) }
  }
`;

/** Iconcake to the alternative: It’s not just the color of the cap. */
const VARIANT_ICONS: Record<ToastVariant, () => JSX.Element> = {
  default: () => <Info />,
  success: () => <CircleCheck />,
  warning: () => <TriangleAlert />,
  destructive: () => <CircleAlert />,
};

export type ToastOptions = {
  /** The title, and the screenwriter and eye are both aware of the notice. */
  title?: JSX.Element;
  /** Description under the heading. */
  description?: JSX.Element;
  variant?: ToastVariant;
  /** How many milliseconds of notice lives. */
  duration?: number;
  /** Not hiding by the timer is just a button or an Escape. */
  persistent?: boolean;
  /**
   * Time for screenrider: `high` - cut (by default),
   * `low` - wait for a pause `low`.
   */
  priority?: "high" | "low";
  /** My own icon. `null` - without iconic, meaning remains in the text. */
  icon?: JSX.Element | null;
  /** The action is within the notice (e.g. “Cancell“). */
  action?: JSX.Element;
  /** A valid signature of the close button. The default is “Close the notice“. */
  closeLabel?: string;
};

type ToastCardProps = ToastOptions & { toastId: number };

/** The contents of one notification: icon, title, description, action, closure. */
function ToastCard(props: ToastCardProps) {
  const [local] = splitProps(props, [
    "toastId",
    "title",
    "description",
    "variant",
    "duration",
    "persistent",
    "priority",
    "icon",
    "action",
    "closeLabel",
  ]);

  const variant = () => local.variant ?? "default";
  const icon = () => (local.icon === undefined ? VARIANT_ICONS[variant()]() : local.icon);

  return (
    <KobalteToast
      toastId={local.toastId}
      duration={local.duration}
      persistent={local.persistent}
      priority={local.priority}
      data-slot="toast"
      data-variant={variant()}
      class={toastVariants({ variant: local.variant })}
    >
      <Show when={icon()}>
        <span
          data-slot="toast-icon"
          aria-hidden="true"
          class="col-start-1 row-start-1 mt-0.5 text-(--toast-accent) [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {icon()}
        </span>
      </Show>

      <Show when={local.title}>
        <KobalteToast.Title
          data-slot="toast-title"
          class="col-start-2 row-start-1 text-sm font-bold tracking-[0.02em]"
        >
          {local.title}
        </KobalteToast.Title>
      </Show>

      <Show when={local.description}>
        <KobalteToast.Description
          data-slot="toast-description"
          class="col-start-2 row-start-2 text-sm text-muted-foreground"
        >
          {local.description}
        </KobalteToast.Description>
      </Show>

      <Show when={local.action}>
        <div
          data-slot="toast-action"
          class="col-start-2 row-start-3 mt-1.5 flex items-center gap-2"
        >
          {local.action}
        </div>
      </Show>

      <KobalteToast.CloseButton
        data-slot="toast-close"
        aria-label={local.closeLabel ?? "Close notice"}
        class={cn(
          "col-start-3 row-start-1 ms-2 inline-flex size-control-sm shrink-0 items-center justify-center",
          "rounded-xs border border-transparent text-muted-foreground",
          // The focus ring is derived from the basic layer, but it needs a keyboard.
          "transition-colors duration-fast ease-out",
          "hover:bg-tag hover:text-foreground",
          "[&_svg]:size-4",
        )}
      >
        <X aria-hidden="true" />
      </KobalteToast.CloseButton>
    </KobalteToast>
  );
}

export type ToastHelper = {
  /** Show the notice. Returns id, which can be closed. */
  (options: ToastOptions): number;
  /** Close the id notice. */
  dismiss: (id: number) => number;
  /** Close all notices, including the line. */
  clear: () => void;
};

function show(options: ToastOptions): number {
  return toaster.show((props) => <ToastCard toastId={props.toastId} {...options} />);
}

/**
 * Imperative helper: `toast({ ... })`Lives outside of Solid Reactivity,
 * So it’s caused by event processors, not the body of a component.
 */
export const toast: ToastHelper = Object.assign(show, {
  dismiss: (id: number) => toaster.dismiss(id),
  clear: () => toaster.clear(),
});

export type ToasterProps = ToastRegionOptions & {
  class?: string;
  id?: string;
  /** Available name of the area of notification. */
  label?: string;
};

/**
 * Notification area: bottom to right, maximum three grand, auto-opening
 * With a pause in guidance and focus, closure on Escape.
 *
 * It’s going to rendezvous once on an app, next to the root of the markup.
 *
 * @example
 * ```tsx
 * <Toaster />
 * <Button onClick={() => toast({ title: "Saved", variant: "success" })}>
 *   Save
 * </Button>
 * ```
 */
export function Toaster(props: ToasterProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);

  return (
    <KobalteToast.Region
      data-slot="toaster"
      aria-label={local.label ?? "Notifications"}
      class={cn(
        // The layer is taken from the scale of the.css: notifications are required to overlap the modules.
        "fixed right-4 bottom-4 z-(--z-toast) flex w-96 max-w-[calc(100vw-2rem)] flex-col",
        local.class,
      )}
      {...rest}
    >
      <style>{TOAST_KEYFRAMES}</style>
      <KobalteToast.List data-slot="toaster-list" class="flex flex-col gap-2" />
    </KobalteToast.Region>
  );
}
