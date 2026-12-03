import { FileText, Layers, Settings } from "lucide-solid";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
  ScrollArea,
  Stack,
} from "@stele-ui/ui";

const files = [
  { name: "container", note: "1440px, поля 10px и три режима ширины" },
  { name: "stack", note: "Шаг из шкалы отступов и логические оси" },
  { name: "section", note: "Якорь и scroll-margin-top под шапку" },
  { name: "page-header", note: "Крошки, h1, описание и действия" },
  { name: "direction", note: "RTL через dir и логические свойства" },
  { name: "typography", note: "Стили заголовков, текста и списков" },
  { name: "item", note: "Слоты start/content/end и состояния" },
  { name: "separator", note: "Hairline 1px с ролью separator" },
  { name: "aspect-ratio", note: "Пропорции видео, квадрата и фото" },
  { name: "breadcrumb", note: "nav + ol, последний пункт — current" },
];

export default function ScrollAreaDemo() {
  return (
    <Stack gap="lg" class="w-full min-w-0">
      <ScrollArea label="Файлы группы" class="h-56 w-full rounded-md border border-border">
        <ItemGroup class="p-2">
          {files.map((file) => (
            <Item interactive>
              <ItemStart>
                <FileText class="size-4" aria-hidden="true" />
              </ItemStart>
              <ItemContent>
                <ItemTitle class="mono">{file.name}.tsx</ItemTitle>
                <ItemDescription>{file.note}</ItemDescription>
              </ItemContent>
              <ItemEnd>
                <Layers class="size-4" aria-hidden="true" />
              </ItemEnd>
            </Item>
          ))}
          <Item>
            <ItemStart>
              <Settings class="size-4" aria-hidden="true" />
            </ItemStart>
            <ItemContent>
              <ItemTitle class="mono">theme-provider.tsx</ItemTitle>
              <ItemDescription>Тёмная тема без вспышки при загрузке.</ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </ScrollArea>

      <p class="text-sm text-muted-foreground">
        Прокрутите список колесом или стрелками, когда область в фокусе. Тень у края
        появляется только тогда, когда содержимое действительно не помещается.
      </p>

      <ScrollArea
        label="Длинные имена файлов"
        orientation="horizontal"
        class="h-12 w-full rounded-md border border-border"
        viewportClass="flex items-center gap-2 px-2"
      >
        {files.map((file) => (
          <span class="mono shrink-0 rounded-xs bg-tag px-2 py-1 text-sm text-tag-foreground">
            {file.name}.tsx
          </span>
        ))}
      </ScrollArea>
    </Stack>
  );
}
