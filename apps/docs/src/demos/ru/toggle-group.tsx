import { createSignal } from "solid-js";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-solid";
import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from "@stele-ui/ui";

export default function ToggleGroupDemo() {
  const [align, setAlign] = createSignal<string | string[] | null>("left");
  const [style, setStyle] = createSignal<string | string[] | null>(["bold"]);

  return (
    <div class="flex flex-wrap items-start gap-6">
      {/* Один пункт из трёх: значение всегда есть. */}
      <ToggleGroup
        aria-label="Выравнивание"
        variant="outline"
        value={align()}
        onChange={setAlign}
      >
        <ToggleGroupItem value="left" aria-label="По левому краю">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="По центру">
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="По правому краю">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>

      {/* Несколько пунктов сразу: начертания независимы друг от друга. */}
      <ToggleGroup aria-label="Начертание" multiple value={style()} onChange={setStyle}>
        <ToggleGroupItem value="bold" aria-label="Жирный">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="italic" aria-label="Курсив">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Подчёркнутый">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup aria-label="Порядок" orientation="vertical" variant="outline">
        <ToggleGroupItem value="first" aria-label="В начало">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="last" aria-label="В конец">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup aria-label="Недоступная группа" disabled variant="outline">
        <ToggleGroupItem value="bold" aria-label="Жирный">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Курсив">
          <Italic />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
