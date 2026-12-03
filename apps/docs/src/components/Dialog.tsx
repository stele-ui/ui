import {
  createEffect,
  createUniqueId,
  onCleanup,
  Show,
  type Accessor,
  type JSX,
} from "solid-js";
import { Portal } from "solid-js/web";

import { cn } from "@stele-ui/ui";

/* ────────────────────────────────────────────────────────────────────────────
   MODEL DOCTOR

   The dock needs exactly two layered model layers: a component search and a mobile
   The menu. Both are over the page, and both have to act like the real one
   dialog: hold focus, close the esc, keep the background hidden,
   Return the trick to the trigger.

   Why not? `@kobalte/core/dialog`, like the library itself: the Kobalte primates
   Package dependency `stele-ui`, not the docs, and in isolation pnpm from
   `apps/docs` You can’t add a bag to the dock
   (set blocked) so the primitive is written here -- exactly that one
   The minimum that two layers need and the same ARIA contract.
   ──────────────────────────────────────────────────────────────────────────── */

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  /** Screenrider title: can be visually hidden. */
  label: string;
  /** The element that gets the focus on opening. */
  initialFocus?: () => HTMLElement | undefined;
  /** Lock it down for subterfuge. */
  closeOnOverlay?: boolean;
  class?: string;
  children: JSX.Element;
};

export function Dialog(props: DialogProps): JSX.Element {
  const titleId = createUniqueId();
  let panel: HTMLDivElement | undefined;
  let restoreTo: HTMLElement | null = null;

  const focusable = (): HTMLElement[] =>
    panel ? [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)] : [];

  // Esc and the trick trap live on the very layer: as long as it’s open, the background is not available.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      props.onClose();
      return;
    }

    if (event.key !== "Tab") return;

    const items = focusable();
    if (items.length === 0) {
      event.preventDefault();
      panel?.focus();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;

    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  createEffect(() => {
    if (!props.open) return;

    restoreTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Hidden the background of Gasim for the opening: “Leaved“ page under the module--
    // Classic loss of orientation.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      const target = props.initialFocus?.() ?? focusable()[0] ?? panel;
      target?.focus();
    });

    onCleanup(() => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      restoreTo?.focus();
    });
  });

  return (
    <Show when={props.open}>
      <Portal>
        <div
          data-slot="dialog-overlay"
          class="fixed inset-0 z-(--z-overlay) bg-overlay"
          onClick={() => {
            if (props.closeOnOverlay !== false) props.onClose();
          }}
        />
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabindex="-1"
          data-slot="dialog"
          class={cn("fixed z-(--z-popover) outline-none", props.class)}
          onKeyDown={onKeyDown}
        >
          <span id={titleId} class="sr-only">
            {props.label}
          </span>
          {props.children}
        </div>
      </Portal>
    </Show>
  );
}

/** A trigger button with all the status attributes. */
export type DialogTriggerProps = {
  open: Accessor<boolean>;
  onToggle: () => void;
  label: string;
  class?: string;
  "aria-keyshortcuts"?: string;
  /** The dictionary key for `aria-label`:: It is available on page 404, with two languages. */
  "data-i18n-attr"?: string;
  children: JSX.Element;
};

export function DialogTrigger(props: DialogTriggerProps): JSX.Element {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={props.open()}
      aria-label={props.label}
      aria-keyshortcuts={props["aria-keyshortcuts"]}
      data-i18n-attr={props["data-i18n-attr"]}
      onClick={props.onToggle}
      class={props.class}
    >
      {props.children}
    </button>
  );
}

export default Dialog;
