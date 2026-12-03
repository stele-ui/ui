import { Separator, Stack } from "@stele-ui/ui";

export default function SeparatorDemo() {
  return (
    <Stack gap="lg" class="max-w-[560px]">
      <Stack gap="sm">
        <p class="text-sm text-foreground">Horizontal</p>
        <Separator />
        <p class="text-sm text-muted-foreground">
          Splits blocks and announces the screenwriter as <span class="mono">separator</span>.
        </p>
      </Stack>

      {/* `self-center` Mandatory where the height is specified: default
          vertical separation device extended to line(`self-stretch`). */}
      <Stack direction="horizontal" gap="md" align="center">
        <span class="text-sm text-foreground">Components</span>
        <Separator orientation="vertical" class="h-4 self-center" />
        <span class="text-sm text-foreground">Tokens</span>
        <Separator orientation="vertical" class="h-4 self-center" />
        <span class="text-sm text-muted-foreground">Accessibility</span>
      </Stack>

      <Stack gap="sm">
        <p class="text-sm text-foreground">Decorative</p>
        <Separator decorative />
        <p class="text-sm text-muted-foreground">
          Line without meaning to the screenrider-- <span class="mono">role="none"</span>.
        </p>
      </Stack>
    </Stack>
  );
}
