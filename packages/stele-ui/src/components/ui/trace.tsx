import {
  createSignal,
  createUniqueId,
  Match,
  Show,
  splitProps,
  Switch,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { ChevronRight, CircleAlert, CircleCheck, LoaderCircle } from "lucide-solid";
import { cn } from "../../lib/cn";

/** Status of the reasoning or calling of the instrument. */
export type TraceStatus = "running" | "done" | "error";

const STATUS_LABELS: Record<TraceStatus, string> = {
  running: "Running",
  done: "Done",
  error: "Error",
};

/** Human length: “12 seconds“, “1 min 5 s“. */
export function formatDuration(ms: number): string {
  if (ms > 0 && ms < 1000) return "< 1 s";
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (rest === 0) return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  return `${minutes} min ${rest} s`;
}

/** Step status: Iconcoe shape is a difference between state and color only helps. */
function TraceStatusIcon(props: { status: TraceStatus }) {
  return (
    <Switch
      fallback={<CircleCheck class="size-4 shrink-0 text-success" aria-hidden="true" />}
    >
      <Match when={props.status === "running"}>
        <LoaderCircle
          class="size-4 shrink-0 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      </Match>
      <Match when={props.status === "error"}>
        <CircleAlert class="size-4 shrink-0 text-danger" aria-hidden="true" />
      </Match>
    </Switch>
  );
}

export type TraceProps = ComponentProps<"div"> & {
  /** The final line. Without it, it’s coming from `duration`. */
  summary?: string;
  /** How many milliseconds were going on, for the line “I thought N seconds.“ */
  duration?: number;
  /** Whether the first line of the line of steps will be set. */
  defaultOpen?: boolean;
  /** Controlled state of disclosure. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Steps are still being taken: container marked `aria-busy`. */
  busy?: boolean;
  class?: string;
};

/**
 * Model reasoning: a rolling list of steps with duration and duration
 * The status and the final line “Didn’t Think N Seconds.“
 *
 * @example
 * ```tsx
 * <Trace duration={12_400} busy={running} defaultOpen>
 *   <TraceStep title="Looking in the files" status="done" duration={900} />
 *   <TraceStep title="Reading Files" status="running" details={<p>src/index.ts</p>} />
 * </Trace>
 * ```
 */
export function Trace(props: TraceProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "summary",
    "duration",
    "defaultOpen",
    "open",
    "onOpenChange",
    "busy",
    "children",
  ]);

  const [uncontrolled, setUncontrolled] = createSignal(local.defaultOpen ?? false);
  const contentId = createUniqueId();

  const isOpen = () => local.open ?? uncontrolled();
  const summary = () =>
    local.summary ??
    (local.duration === undefined ? "Reasoning" : `Thought for ${formatDuration(local.duration)}`);

  const toggle = () => {
    const next = !isOpen();
    if (local.open === undefined) setUncontrolled(next);
    local.onOpenChange?.(next);
  };

  return (
    <div
      data-slot="trace"
      data-state={isOpen() ? "open" : "closed"}
      aria-busy={local.busy ? "true" : undefined}
      class={cn("w-full rounded-md border border-border bg-card text-sm", local.class)}
      {...rest}
    >
      <button
        data-slot="trace-trigger"
        type="button"
        aria-expanded={isOpen()}
        aria-controls={contentId}
        onClick={toggle}
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition-colors duration-fast ease-out hover:bg-surface"
      >
        <ChevronRight
          class={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-slow ease-out",
            isOpen() && "rotate-90",
          )}
          aria-hidden="true"
        />
        <span class="flex-1 truncate">{summary()}</span>
        <Show when={local.busy}>
          <LoaderCircle class="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />
        </Show>
      </button>

      <Show when={isOpen()}>
        <div id={contentId} data-slot="trace-content" class="border-t border-border px-3 py-2">
          <ol data-slot="trace-steps" class="flex flex-col gap-2">
            {local.children}
          </ol>
        </div>
      </Show>
    </div>
  );
}

export type TraceStepProps = Omit<ComponentProps<"li">, "title"> & {
  /** What the model did was, “I’m looking in the documentation.“ */
  title: string;
  status?: TraceStatus;
  /** The length of the step is in milliseconds. */
  duration?: number;
  /** Step details: call arguments, files found, error. */
  details?: JSX.Element;
  /** I want to open the details right away. */
  defaultOpen?: boolean;
  /** Controlled state of disclosure of step details. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
};

/**
 * The moment of reasoning, the switch only comes when there’s something
 * Open: The button is not action-free, and it knocks down both the mouse and the screenr.
 */
export function TraceStep(props: TraceStepProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "status",
    "duration",
    "details",
    "defaultOpen",
    "open",
    "onOpenChange",
  ]);

  const [uncontrolled, setUncontrolled] = createSignal(local.defaultOpen ?? false);
  const detailsId = createUniqueId();

  const open = () => local.open ?? uncontrolled();
  const status = (): TraceStatus => local.status ?? "done";
  const hasDetails = () => local.details !== undefined && local.details !== null;

  const toggle = () => {
    const next = !open();
    if (local.open === undefined) setUncontrolled(next);
    local.onOpenChange?.(next);
  };

  const row = () => (
    <>
      <TraceStatusIcon status={status()} />
      {/* The long name of the step is cut off, so the full text lives in the clue. */}
      <span class="min-w-0 flex-1 truncate" title={local.title}>
        {local.title}
      </span>
      <span class="sr-only">{STATUS_LABELS[status()]}</span>
      <Show when={local.duration !== undefined}>
        <span class="mono shrink-0 text-muted-foreground">
          {formatDuration(local.duration ?? 0)}
        </span>
      </Show>
    </>
  );

  return (
    <li
      data-slot="trace-step"
      data-status={status()}
      data-state={hasDetails() ? (open() ? "open" : "closed") : undefined}
      class={cn("flex flex-col gap-1", local.class)}
      {...rest}
    >
      <Show
        when={hasDetails()}
        fallback={
          <div data-slot="trace-step-row" class="flex items-center gap-2">
            {row()}
          </div>
        }
      >
        <button
          data-slot="trace-step-trigger"
          type="button"
          aria-expanded={open()}
          aria-controls={detailsId}
          onClick={toggle}
          // The horizontal retreat is the same as the undetailed row:
          // There should be no two different left limits in one list.
          class="flex w-full items-center gap-2 rounded-xs py-0.5 text-left transition-colors duration-fast ease-out hover:bg-surface"
        >
          {row()}
          <ChevronRight
            class={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-fast ease-out",
              open() && "rotate-90",
            )}
            aria-hidden="true"
          />
        </button>

        <Show when={open()}>
          <div
            id={detailsId}
            data-slot="trace-step-details"
            class="border-l border-border pl-3 text-muted-foreground"
          >
            {local.details}
          </div>
        </Show>
      </Show>
    </li>
  );
}
