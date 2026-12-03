import { Folder } from "lucide-solid";
import {
  DirectionProvider,
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
  Stack,
  useDirection,
  type Direction,
} from "@stele-ui/ui";

/** Что видит контекст: то же направление, что стоит атрибутом `dir`. */
function DirectionReadout() {
  const dir = useDirection();
  return <span class="label-mono">dir = {dir()}</span>;
}

/* Один и тот же набор кита в двух направлениях: ни один компонент не
   переворачивается вручную — раскладку ведут логические свойства. */
function DirectionSample(props: { dir: Direction }) {
  return (
    <DirectionProvider dir={props.dir}>
      <Stack gap="sm" class="rounded-md border border-border bg-card p-4">
        <DirectionReadout />

        <ItemGroup>
          <Item variant="bordered" interactive>
            <ItemStart>
              <Folder class="size-4" aria-hidden="true" />
            </ItemStart>
            <ItemContent>
              <ItemTitle>Контракт кита</ItemTitle>
              <ItemDescription>Правила, по которым группы не пересекаются по файлам.</ItemDescription>
            </ItemContent>
            <ItemEnd>
              <span class="mono text-sm">12 КБ</span>
            </ItemEnd>
          </Item>
        </ItemGroup>

        <div class="border-s-2 border-foreground ps-3 text-sm text-muted-foreground">
          Граница <span class="mono">border-s-2</span> и отступ{" "}
          <span class="mono">ps-3</span> — на стороне начала письма.
        </div>
      </Stack>
    </DirectionProvider>
  );
}

export default function DirectionDemo() {
  return (
    <Stack gap="lg">
      <DirectionSample dir="ltr" />
      <DirectionSample dir="rtl" />

      <p class="text-sm text-muted-foreground">
        Провайдер прозрачен для раскладки: рамка и фон — у блока внутри него. Логические
        свойства <span class="mono">ms-*</span>, <span class="mono">me-*</span> и{" "}
        <span class="mono">text-start</span> читают <span class="mono">dir</span> сами.
      </p>
    </Stack>
  );
}
