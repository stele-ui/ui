import { createSignal, Show } from "solid-js";
import { Button, Trace, TraceStep } from "@stele-ui/ui";

export default function TraceDemo() {
  const [running, setRunning] = createSignal(false);

  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <Trace defaultOpen busy={running()} duration={running() ? 4_200 : 12_400}>
        <TraceStep title="Looking in the files" status="done" duration={900} />
        <TraceStep
          title="Read src/index.ts"
          status="done"
          duration={2_400}
          details={<p class="mono">Export ThemeProvider found: line 41</p>}
        />
        <TraceStep
          title="I’m running tests"
          status={running() ? "running" : "error"}
          duration={running() ? undefined : 6_100}
          details={<p class="mono">FAL quastionnaire.test.tsx — No “Send“ button found</p>}
        />
        <TraceStep
          title="Checking the long step name with the trim so that the line doesn’t move"
          status="done"
          duration={1_100}
          details={<p>The full name is shown in the guide.</p>}
        />
        <TraceStep
          title="I’m taking care of the sub-task"
          status="done"
          duration={3_400}
          defaultOpen
          details={
            // The thought: the sub-tasks and the outcome.
            <Trace defaultOpen summary="Inside the sub-task">
              <TraceStep title="Compare Two Approaches" status="done" duration={1_200} />
              <TraceStep title="I’m writing a conclusion" status="running" />
            </Trace>
          }
        />
      </Trace>

      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setRunning((value) => !value)}>
          {running() ? "Complete with Error" : "Start again"}
        </Button>
        <span class="text-sm text-muted-foreground">
          As long as the steps are going, the container <code class="mono">aria-busy</code>, and instead of the checkbox
          It’s the icon spinning.
        </span>
      </div>

      {/* The result is that steps are hidden, and there’s one line with duration. */}
      <Trace duration={65_000}>
        <TraceStep title="I’m taking up context" status="done" duration={3_200} />
        <TraceStep title="I’ll formulate a response" status="done" duration={1_400} />
      </Trace>

      <Show when={!running()}>
        <p class="text-sm text-muted-foreground">
          The error of step is read by icon and hidden by the signature “fault“ — color here is only helpful.
        </p>
      </Show>
    </div>
  );
}
