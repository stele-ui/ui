import {
  createMemo,
  createResource,
  createSignal,
  ErrorBoundary,
  lazy,
  Show,
  Suspense,
  type Component,
  type JSX,
} from "solid-js";

import { Dynamic } from "solid-js/web";

import { cn } from "@stele-ui/ui";

import { demoKey, demoSources } from "../lib/demo-sources";
import { trackPaginationChange } from "../lib/analytics";
import { currentLocale, translator } from "../lib/i18n";

import { CodeBlock } from "./CodeBlock";

type DemoProps = { onPageChange?: (page: number) => void };
const demoModules = import.meta.glob<{ default: Component<DemoProps> }>(["../demos/*.tsx", "../demos/ru/*.tsx"]);

/** Stamp instead of demo: file not available or without `export default`. */
function Missing(props: { name: string; reason: "absent" | "empty" }) {
  const msg = translator(currentLocale());
  return (
    <div
      data-slot="preview-missing"
      class="flex flex-col gap-2 rounded-md border border-dashed border-border bg-surface p-6"
    >
      <p class="text-sm text-foreground">
        {props.reason === "absent"
          ? msg("preview.missing.absent", { name: props.name })
          : msg("preview.missing.empty", { name: props.name })}
      </p>
      <p class="text-sm text-muted-foreground">
        {msg("preview.missing.expected")}{" "}
        <code class="mono text-sm">apps/docs/src/demos/{props.name}.tsx</code>{" "}
        {msg("preview.missing.expectedTail")}
      </p>
    </div>
  );
}

/** Demo rendezvous failed: we show the text, not the empty frame. */
function Failed(props: { name: string; error: unknown; reset: () => void }) {
  const msg = translator(currentLocale());
  const message = () => (props.error instanceof Error ? props.error.message : String(props.error));
  return (
    <div
      data-slot="preview-error"
      class="flex flex-col gap-2 rounded-md border border-destructive bg-surface p-6"
    >
      <p class="text-sm text-danger">{msg("preview.failed", { name: props.name })}</p>
      <pre class="mono max-h-40 overflow-auto text-sm text-muted-foreground">{message()}</pre>
      <button
        type="button"
        onClick={props.reset}
        class="self-start rounded-xs border border-border px-2 py-1 text-sm text-muted-foreground transition-colors duration-fast hover:border-border-hover hover:text-foreground"
      >
        {msg("preview.retry")}
      </button>
    </div>
  );
}

type DemoComponent = Component<DemoProps> & { preload?: () => Promise<unknown> };

/** Lender components cache: The switch to Code / View does not load the cup again. */
const lazyCache = new Map<string, DemoComponent>();

function demoComponent(key: string, name: string): DemoComponent {
  const cached = lazyCache.get(key);
  if (cached) return cached;

  const loader = demoModules[key];
  const component: DemoComponent = loader
    ? (lazy(async () => {
        const module = await loader();
        return { default: module.default };
      }) as DemoComponent)
    : () => <Missing name={name} reason="absent" />;

  lazyCache.set(key, component);
  return component;
}

export type PreviewProps = {
  /** File Name `apps/docs/src/demos/<name>.tsx`. */
  name: string;
  /** Non-binding signature of an example. */
  title?: string;
  class?: string;
};

export function Preview(props: PreviewProps): JSX.Element {
  const locale = currentLocale();
  const msg = translator(locale);
  const [tab, setTab] = createSignal<"preview" | "code">("preview");
  // Try-timer: its change recreates the link to the component, which means
  // Reassembly Unit (Solid does not know the missing `key`, gives the bulkhead `<Show keyed>`).
  const [attempt, setAttempt] = createSignal(0);

  const key = createMemo(() => demoKey(props.name, locale));
  const known = () => key() in demoModules;
  const hasSource = () => key() in demoSources;
  // Fetch source only when the reader opens the Code tab.
  const [source] = createResource(
    () => tab() === "code" && hasSource() && key(),
    (path) => demoSources[path]?.().catch(() => undefined),
  );

  const active = createMemo(() => {
    attempt();
    return demoComponent(key(), props.name);
  });

  const retry = () => {
    lazyCache.delete(key());
    setAttempt((value) => value + 1);
  };

  return (
    <section
      data-slot="preview"
      data-demo={props.name}
      class={cn("my-6 overflow-hidden rounded-md border border-border bg-card", props.class)}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div class="flex min-w-0 items-baseline gap-2">
          <Show when={props.title}>
            <span class="truncate text-sm font-medium text-card-foreground">{props.title}</span>
          </Show>
          <span class="label-mono truncate">{props.name}.tsx</span>
        </div>

        <div
          role="tablist"
          aria-label={msg("preview.tabs.label")}
          class="flex items-center gap-1 rounded-md border border-border p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab() === "preview"}
            data-state={tab() === "preview" ? "active" : "inactive"}
            onClick={() => setTab("preview")}
            class={cn(
              "rounded-xs px-2 py-1 text-sm text-muted-foreground transition-colors duration-fast",
              "hover:text-foreground",
              "data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground",
            )}
          >
            {msg("preview.tab.preview")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab() === "code"}
            data-state={tab() === "code" ? "active" : "inactive"}
            onClick={() => setTab("code")}
            disabled={!hasSource()}
            class={cn(
              "rounded-xs px-2 py-1 text-sm text-muted-foreground transition-colors duration-fast",
              "hover:text-foreground",
              "data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {msg("preview.tab.code")}
          </button>
        </div>
      </header>

      <Show when={tab() === "preview"}>
        <div data-slot="preview-body" class="min-h-24 overflow-x-auto bg-card p-4 sm:p-6">
          <Show when={known()} fallback={<Missing name={props.name} reason="absent" />}>
            <ErrorBoundary
              fallback={(error) => <Failed name={props.name} error={error} reset={retry} />}
            >
              <Suspense
                fallback={
                  <div
                    data-slot="preview-loading"
                    class="flex items-center gap-2 text-sm text-muted-foreground"
                    aria-live="polite"
                  >
                    <span class="size-2 animate-pulse rounded-full bg-muted-foreground" />
                    {msg("preview.loading")}
                  </div>
                }
              >
                {/* `keyed` Reassembly the block when the component is changed to the component--
                    This is exactly what the “Try Again“ button does. */}
                <Show when={active()} keyed>
                  {(Example) => (
                    <Dynamic
                      component={Example}
                      onPageChange={props.name === "pagination" ? trackPaginationChange : undefined}
                    />
                  )}
                </Show>
              </Suspense>
            </ErrorBoundary>
          </Show>
        </div>
      </Show>

      <Show when={tab() === "code"}>
        <Show
          when={!source.loading}
          fallback={<p role="status" class="p-4 text-sm text-muted-foreground">{msg("preview.loading")}</p>}
        >
          <Show when={source()} fallback={<Missing name={props.name} reason="empty" />}>
            {(code) => <CodeBlock code={code()} filename={`${props.name}.tsx`} />}
          </Show>
        </Show>
      </Show>
    </section>
  );
}
