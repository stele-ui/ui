import { ChevronDown } from "lucide-solid";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Stack,
} from "@stele-ui/ui";

/** Список файлов, который раскрывается внутри блока. */
function Files() {
  return (
    <ItemGroup class="px-1 pt-2">
      <Item>
        <ItemContent>
          <ItemTitle class="mono">container.tsx</ItemTitle>
          <ItemDescription>Контейнер страницы и три режима ширины.</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle class="mono">container.test.tsx</ItemTitle>
          <ItemDescription>Рендер, варианты, внешний класс и атрибуты.</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle class="mono">container.mdx</ItemTitle>
          <ItemDescription>Страница доки с живым примером.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}

export default function CollapsibleDemo() {
  return (
    <Stack gap="lg" class="max-w-[560px]">
      {/* Открытый блок: видно и содержимое, и повёрнутый шеврон. */}
      <Collapsible defaultOpen class="rounded-md border border-border bg-card p-2">
        <CollapsibleTrigger class="group/collapsible w-full">
          <span>Файлы компонента</span>
          <ChevronDown
            class="size-4 text-muted-foreground transition-transform duration-base ease-out group-aria-expanded/collapsible:rotate-180"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Files />
        </CollapsibleContent>
      </Collapsible>

      {/* Закрытый блок: та же пара, но содержимого в DOM ещё нет. */}
      <Collapsible class="rounded-md border border-border bg-card p-2">
        <CollapsibleTrigger class="group/collapsible w-full">
          <span>Тесты и документация</span>
          <ChevronDown
            class="size-4 text-muted-foreground transition-transform duration-base ease-out group-aria-expanded/collapsible:rotate-180"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p class="px-3 pt-2 text-sm text-muted-foreground">
            Пока блок закрыт, содержимого нет в DOM — скринридер до него не дойдёт.
            У открытого блока выше триггер держит{" "}
            <span class="mono">aria-expanded="true"</span> и ссылается на область
            через <span class="mono">aria-controls</span>.
          </p>
        </CollapsibleContent>
      </Collapsible>
    </Stack>
  );
}
