import {
  createEffect,
  createSignal,
  createUniqueId,
  onMount,
  Show,
  splitProps,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { CircleStop, Send } from "lucide-solid";
import { cn } from "../../lib/cn";
import { Button } from "./button";

/** The default symbol limit: the counter is activated when approaching it. */
const DEFAULT_MAX_LENGTH = 4000;

export type PromptInputProps = Omit<ComponentProps<"form">, "onSubmit"> & {
  /** The control value, without it, the component holds the text itself. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Sending prompt, calling on Enter and on the button. */
  onSubmit?: (value: string) => void;
  /** Generator stop: the button is shown instead of sending, until `busy`. */
  onStop?: () => void;
  /** Generate: field is blocked, the dispatch button is replaced by stop. */
  busy?: boolean;
  /** Field’s off at all. */
  disabled?: boolean;
  /** How many lines grow, the field is then rolled. */
  maxRows?: number;
  /** The symbol’s lime. The meter is displayed when you approach it. */
  maxLength?: number;
  placeholder?: string;
  /** Text field name available ( default-- `placeholder`). */
  inputLabel?: string;
  /** ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪♪♪♪ ♪♪ ♪♪♪♪♪♪♪♪♪ ♪♪♪♪♪♪ `Attachment` above the input field. */
  attachments?: JSX.Element;
  /** A tip about hot keys. `false` - to hide. */
  hint?: string | false;
  submitLabel?: string;
  stopLabel?: string;
  class?: string;
};

/**
 * Prompt input field: auto altitude `maxRows`, sending it to Enter,
 * Transport the line on the Shift+Enter, the attachments and the stop button.
 *
 * Own `textarea` Instead of the group of forms: field
 * The logic of height, the limit and the keys, and the currents are the same.
 *
 * @example
 * ```tsx
 * <PromptInput
 *   busy={generating}
 *   maxLength={280}
 *   onSubmit={send}
 *   onStop={stop}
 *   attachments={<Attachment name="brief.pdf" type="application/pdf" />}
 * />
 * ```
 */
export function PromptInput(props: PromptInputProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "value",
    "defaultValue",
    "onValueChange",
    "onSubmit",
    "onStop",
    "busy",
    "disabled",
    "maxRows",
    "maxLength",
    "placeholder",
    "inputLabel",
    "attachments",
    "hint",
    "submitLabel",
    "stopLabel",
    "children",
  ]);

  const [inner, setInner] = createSignal(local.defaultValue ?? "");
  const counterId = createUniqueId();
  let field: HTMLTextAreaElement | undefined;

  const value = () => local.value ?? inner();
  const limit = () => local.maxLength ?? DEFAULT_MAX_LENGTH;
  const busy = () => Boolean(local.busy);
  const locked = () => Boolean(local.disabled) || busy();
  const rows = () => Math.max(1, local.maxRows ?? 8);
  const customHint = () => (typeof local.hint === "string" ? local.hint : undefined);

  const remaining = () => limit() - value().length;
  const showCounter = () => value().length >= limit() * 0.8;
  const atLimit = () => remaining() <= 0;
  const canSubmit = () => !locked() && value().trim().length > 0;

  const setValue = (next: string) => {
    if (local.value === undefined) setInner(next);
    local.onValueChange?.(next);
  };

  /** Auto altitude: Field grows by content but not higher `maxRows` Line. */
  const resize = () => {
    const element = field;
    if (!element) return;
    element.style.height = "auto";
    const styles = getComputedStyle(element);
    // jsdom doesn’t count layout; we take reasonable backup values.
    const lineHeight = Number.parseFloat(styles.lineHeight);
    const padding = Number.parseFloat(styles.paddingTop) + Number.parseFloat(styles.paddingBottom);
    const rowHeight = Number.isFinite(lineHeight) && lineHeight > 0 ? lineHeight : 20;
    const paddingY = Number.isFinite(padding) && padding > 0 ? padding : 16;
    const max = rowHeight * rows() + paddingY;
    element.style.height = `${Math.min(element.scrollHeight, max)}px`;
    element.style.overflowY = element.scrollHeight > max ? "auto" : "hidden";
  };

  const submit = () => {
    if (!canSubmit()) return;
    local.onSubmit?.(value());
    if (local.value === undefined) setValue("");
  };

  const handleSubmit = (event: Event) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown: JSX.EventHandler<HTMLTextAreaElement, KeyboardEvent> = (event) => {
    // The Shift+Enter is a line transfer, and the Enter is owned by IME during the set of characters.
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    submit();
  };

  // The significance changes from outside, the height must be counted. We believe in the micro-task:
  // The browser sets a new value to DOM after the effect, and `scrollHeight`
  // The field is still the same as the one in the line.
  createEffect(() => {
    value();
    rows();
    queueMicrotask(resize);
  });

  onMount(resize);

  return (
    <form
      data-slot="prompt-input"
      data-disabled={local.disabled ? "" : undefined}
      aria-busy={busy() ? "true" : undefined}
      onSubmit={handleSubmit}
      class={cn(
        "flex w-full flex-col gap-2 rounded-md border border-input bg-card p-2",
        "transition-colors duration-base ease-out",
        // The trick ring is drawn around the whole field: the textarea has its own frame inside.
        "has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring",
        local.disabled && "opacity-60",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.attachments}>
        <div data-slot="prompt-input-attachments" class="flex flex-wrap gap-2">
          {local.attachments}
        </div>
      </Show>

      <textarea
        ref={field}
        data-slot="prompt-input-textarea"
        rows={1}
        class={cn(
          "w-full resize-none border-0 bg-transparent p-0 text-sm text-foreground outline-none",
          "placeholder:text-muted-foreground",
          "disabled:cursor-not-allowed",
        )}
        value={value()}
        placeholder={local.placeholder ?? "Ask me something"}
        aria-label={local.inputLabel ?? local.placeholder ?? "Ask me something"}
        maxLength={limit()}
        disabled={locked()}
        aria-describedby={showCounter() ? counterId : undefined}
        onInput={(event) => {
          setValue(event.currentTarget.value);
          resize();
        }}
        onKeyDown={handleKeyDown}
      />

      <div data-slot="prompt-input-toolbar" class="flex items-center gap-2">
        <div data-slot="prompt-input-actions" class="flex min-w-0 flex-1 items-center gap-1">
          {local.children}
        </div>

        <Show when={showCounter()}>
          <span
            id={counterId}
            data-slot="prompt-input-counter"
            data-at-limit={atLimit() ? "" : undefined}
            // The meter appears at the limit and is required to report it
            // The field is connected to it through `aria-describedby` Just for reading.
            role="status"
            class={cn(
              "mono shrink-0 text-sm",
              // Three steps instead of two: “the limit is soon“, “almost everything“, “near nowhere“.
              remaining() > limit() * 0.1
                ? "text-muted-foreground"
                : atLimit()
                  ? "text-danger"
                  : "text-warning",
            )}
          >
            {`${value().length} / ${limit()}`}
          </span>
        </Show>

        <Show when={local.hint !== false}>
          <span
            data-slot="prompt-input-hint"
            class="hidden items-center gap-1.5 text-muted-foreground sm:flex"
          >
            <Show
              when={customHint()}
              fallback={
                <>
                  <kbd class="mono rounded-xs border border-border bg-surface px-1">Enter</kbd>
                  <span>Send</span>
                  <kbd class="mono rounded-xs border border-border bg-surface px-1">
                    Shift + Enter
                  </kbd>
                  <span>transport</span>
                </>
              }
            >
              {(text) => <span>{text()}</span>}
            </Show>
          </span>
        </Show>

        <Show
          when={!busy()}
          fallback={
            <Button
              data-slot="prompt-input-stop"
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label={local.stopLabel ?? "Stop Generator"}
              onClick={() => local.onStop?.()}
            >
              <CircleStop aria-hidden="true" />
            </Button>
          }
        >
          <Button
            data-slot="prompt-input-submit"
            type="submit"
            size="icon-sm"
            variant="primary"
            disabled={!canSubmit()}
            aria-label={local.submitLabel ?? "Send"}
          >
            <Send aria-hidden="true" />
          </Button>
        </Show>
      </div>
    </form>
  );
}
