import { Resizable, ResizableHandle, ResizablePanel, Stack } from "@stele-ui/ui";

export default function ResizableDemo() {
  return (
    <Stack gap="sm" class="max-w-[720px]">
      <Resizable class="h-64 rounded-md border border-border bg-card">
        <ResizablePanel initialSize={0.28} minSize={0.15} class="p-4">
          <p class="label-mono">Panel</p>
          <p class="mt-2 text-sm text-muted-foreground">
            Pull the mouse divider or press the arrow when it’s focused.
          </p>
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel initialSize={0.44} class="p-4">
          <p class="label-mono">Content</p>
          <p class="mt-2 text-sm text-muted-foreground">
            Dimensions are considered as: <span class="mono">minSize</span> and{" "}
            <span class="mono">maxSize</span> Limit the movement of the panel.
          </p>
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel initialSize={0.28} class="p-4">
          <p class="label-mono">Previe</p>
          <p class="mt-2 text-sm text-muted-foreground">
            The double click on the divider returns the initial proportions.
          </p>
        </ResizablePanel>
      </Resizable>

      <p class="text-sm text-muted-foreground">
        Division — <span class="mono">role="separator"</span> c{" "}
        <span class="mono">aria-orientation</span> and current value in{" "}
        <span class="mono">aria-valuenow</span>.
      </p>
    </Stack>
  );
}
