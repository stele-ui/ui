import { For, Show, createSignal } from "solid-js";
import { Button, Skeleton } from "@stele-ui/ui";

/** Same content that the plug draws: one line per skeleton line. */
const REPORT_LINES = [
  "1,284 assemblies have been collected.",
  "The average time is 42 seconds.",
  "There were no falls overnight.",
];

export default function SkeletonDemo() {
  const [loaded, setLoaded] = createSignal(false);

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      {/* Main Skeleton Check: Sub-shuffle does not move content
          The height of the skeleton line is the line of 14px/20px. */}
      <div class="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setLoaded((current) => !current)}>
          {loaded() ? "Show plug" : "Show Content"}
        </Button>
        <span class="text-sm text-muted-foreground">The height of the block does not change</span>
      </div>

      <div class="flex items-start gap-3 rounded-md border border-border bg-card p-4">
        <Show when={loaded()} fallback={<Skeleton variant="circle" />}>
          <span class="size-10 shrink-0 rounded-full border border-border bg-muted" />
        </Show>

        <div class="min-w-0 flex-1">
          <Show
            when={loaded()}
            fallback={
              <>
                <Skeleton variant="text" />
                <Skeleton variant="text" lines={3} />
              </>
            }
          >
            <p class="m-0 text-sm font-bold tracking-[0.02em]">November report</p>
            <For each={REPORT_LINES}>
              {(line) => <p class="m-0 text-sm text-muted-foreground">{line}</p>}
            </For>
          </Show>
        </div>
      </div>

      {/* Media block and one short line of signature. */}
      <div class="flex flex-col gap-3">
        <Skeleton variant="block" class="h-32" />
        <Skeleton variant="text" class="w-1/2" />
      </div>

      {/* The column of lines without the wrapping: this is the way the list or table in the download looks. */}
      <div class="flex flex-col gap-2">
        <Skeleton variant="text" />
        <Skeleton variant="text" />
      </div>
    </div>
  );
}
