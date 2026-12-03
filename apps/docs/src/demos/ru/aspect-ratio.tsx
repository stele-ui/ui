import { For } from "solid-js";
import { AspectRatio, Stack } from "@stele-ui/ui";

/* Размеры и подписи держим одной таблицей: так пример показывает все пять
   пропорций и не расползается при добавлении шестой. */
const ratios = [
  { ratio: "video", label: "video · 16/9", caption: "Обложка записи, встраиваемое видео." },
  { ratio: "square", label: "square · 1/1", caption: "Аватар или иконка компонента." },
  { ratio: "photo", label: "photo · 4/3", caption: "Скриншот интерфейса." },
  { ratio: "wide", label: "wide · 21/9", caption: "Баннер раздела во всю ширину." },
  { ratio: "portrait", label: "portrait · 3/4", caption: "Постер, вертикальное превью." },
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
