import { Resizable, ResizableHandle, ResizablePanel, Stack } from "@stele-ui/ui";

export default function ResizableDemo() {
  return (
    <Stack gap="sm" class="max-w-[720px]">
      <Resizable class="h-64 rounded-md border border-border bg-card">
        <ResizablePanel initialSize={0.28} minSize={0.15} class="p-4">
          <p class="label-mono">Панель</p>
          <p class="mt-2 text-sm text-muted-foreground">
            Потяните разделитель мышью или нажмите стрелку, когда он в фокусе.
          </p>
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel initialSize={0.44} class="p-4">
          <p class="label-mono">Содержимое</p>
          <p class="mt-2 text-sm text-muted-foreground">
            Размеры считаются в долях: <span class="mono">minSize</span> и{" "}
            <span class="mono">maxSize</span> ограничивают ход панели.
          </p>
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel initialSize={0.28} class="p-4">
          <p class="label-mono">Превью</p>
          <p class="mt-2 text-sm text-muted-foreground">
            Двойной клик по разделителю возвращает исходные пропорции.
          </p>
        </ResizablePanel>
      </Resizable>

      <p class="text-sm text-muted-foreground">
        Разделитель — <span class="mono">role="separator"</span> с{" "}
        <span class="mono">aria-orientation</span> и текущим значением в{" "}
        <span class="mono">aria-valuenow</span>.
      </p>
    </Stack>
  );
}
