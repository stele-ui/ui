import { For } from "solid-js";
import { AspectRatio, Stack } from "@stele-ui/ui";

/* The size and signature of the table are the same: this is the example of all five
   The ratio is not spread when adding the sixth. */
const ratios = [
  { ratio: "video", label: "video · 16/9", caption: "The cover of the tape, the video built up." },
  { ratio: "square", label: "square · 1/1", caption: "Avatar or an icon of the component." },
  { ratio: "photo", label: "photo · 4/3", caption: "Screen of the interface." },
  { ratio: "wide", label: "wide · 21/9", caption: "The banner’s all wide." },
  { ratio: "portrait", label: "portrait · 3/4", caption: "A poster, a vertical preveitous." },
] as const;

export default function AspectRatioDemo() {
  return (
    <Stack direction="horizontal" gap="lg" wrap>
      <For each={ratios}>
        {(item) => (
          <Stack gap="sm" class="w-56">
            <AspectRatio ratio={item.ratio} rounded class="border border-border bg-muted">
              <div class="flex size-full items-center justify-center">
                <span class="label-mono">{item.label}</span>
              </div>
            </AspectRatio>
            <p class="text-sm text-muted-foreground">{item.caption}</p>
          </Stack>
        )}
      </For>
    </Stack>
  );
}
