import { createSignal } from "solid-js";
import { AlignLeft, Bold, Italic, Underline } from "lucide-solid";
import { Toggle } from "@stele-ui/ui";

export default function ToggleDemo() {
  const [bold, setBold] = createSignal(false);
  const [italic, setItalic] = createSignal(true);
  const [underline, setUnderline] = createSignal(false);
  const [left, setLeft] = createSignal(true);

  return (
    <div class="flex flex-col gap-4">
      {/* default option: a transparent button for the tool panel. */}
      <div class="flex items-center gap-2">
        <Toggle aria-label="Fat" pressed={bold()} onChange={setBold}>
          <Bold />
        </Toggle>
        <Toggle aria-label="Course" pressed={italic()} onChange={setItalic}>
          <Italic />
        </Toggle>
        <Toggle aria-label="Underlined" pressed={underline()} onChange={setUnderline}>
          <Underline />
        </Toggle>
        <Toggle aria-label="Left edge" pressed={left()} onChange={setLeft}>
          <AlignLeft />
        </Toggle>
      </div>

      {/* Box option: when the switch is separate from the other. */}
      <div class="flex items-center gap-2">
        <Toggle variant="outline" pressed={bold()} onChange={setBold} class="gap-2">
          <Bold />
          Fat
        </Toggle>
        <Toggle variant="outline" pressed={italic()} onChange={setItalic} class="gap-2">
          <Italic />
          Course
        </Toggle>
        <Toggle variant="outline" disabled pressed class="gap-2">
          <Underline />
          Deleted
        </Toggle>
      </div>

      {/* Square Dimensions: 28 / 36 / 44 - The same scale as the button. */}
      <div class="flex items-center gap-2">
        <Toggle size="sm" variant="outline" aria-label="Fat" pressed={bold()} onChange={setBold}>
          <Bold />
        </Toggle>
        <Toggle
          size="icon"
          variant="outline"
          aria-label="Fat"
          pressed={bold()}
          onChange={setBold}
        >
          <Bold />
        </Toggle>
        <Toggle size="lg" variant="outline" aria-label="Fat" pressed={bold()} onChange={setBold}>
          <Bold />
        </Toggle>
      </div>

      <p
        class="max-w-md text-sm text-muted-foreground"
        classList={{
          "font-bold": bold(),
          italic: italic(),
          underline: underline(),
        }}
      >
        The hierarchy in the library is based on the gray steps, the weight of the font and the hairline border, not on the gray steps
        The color.
      </p>
    </div>
  );
}
