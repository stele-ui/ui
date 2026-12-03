import { createSignal } from "solid-js";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-solid";
import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from "@stele-ui/ui";

export default function ToggleGroupDemo() {
  const [align, setAlign] = createSignal<string | string[] | null>("left");
  const [style, setStyle] = createSignal<string | string[] | null>(["bold"]);

  return (
    <div class="flex flex-wrap items-start gap-6">
      {/* One of three points: there’s always a meaning. */}
      <ToggleGroup
        aria-label="Equalization"
        variant="outline"
        value={align()}
        onChange={setAlign}
      >
        <ToggleGroupItem value="left" aria-label="Left edge">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Center">
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Right edge">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>

      {/* Several points at once: the outlines are independent of each other. */}
      <ToggleGroup aria-label="List" multiple value={style()} onChange={setStyle}>
        <ToggleGroupItem value="bold" aria-label="Fat">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="italic" aria-label="Course">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underlined">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup aria-label="Order" orientation="vertical" variant="outline">
        <ToggleGroupItem value="first" aria-label="Start">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="last" aria-label="End">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup aria-label="Unaffordable group" disabled variant="outline">
        <ToggleGroupItem value="bold" aria-label="Fat">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Course">
          <Italic />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
