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
      {/* Вариант по умолчанию: прозрачная кнопка для панели инструментов. */}
      <div class="flex items-center gap-2">
        <Toggle aria-label="Жирный" pressed={bold()} onChange={setBold}>
          <Bold />
        </Toggle>
        <Toggle aria-label="Курсив" pressed={italic()} onChange={setItalic}>
          <Italic />
        </Toggle>
        <Toggle aria-label="Подчёркнутый" pressed={underline()} onChange={setUnderline}>
          <Underline />
        </Toggle>
        <Toggle aria-label="По левому краю" pressed={left()} onChange={setLeft}>
          <AlignLeft />
        </Toggle>
      </div>

      {/* Вариант с рамкой: когда переключатель стоит отдельно от других. */}
      <div class="flex items-center gap-2">
        <Toggle variant="outline" pressed={bold()} onChange={setBold} class="gap-2">
          <Bold />
          Жирный
        </Toggle>
        <Toggle variant="outline" pressed={italic()} onChange={setItalic} class="gap-2">
          <Italic />
          Курсив
        </Toggle>
        <Toggle variant="outline" disabled pressed class="gap-2">
          <Underline />
          Зачёркнутый
        </Toggle>
      </div>

      {/* Квадратные размеры: 28 / 36 / 44 — та же шкала, что у кнопки. */}
      <div class="flex items-center gap-2">
        <Toggle size="sm" variant="outline" aria-label="Жирный" pressed={bold()} onChange={setBold}>
          <Bold />
        </Toggle>
        <Toggle
          size="icon"
          variant="outline"
          aria-label="Жирный"
          pressed={bold()}
          onChange={setBold}
        >
          <Bold />
        </Toggle>
        <Toggle size="lg" variant="outline" aria-label="Жирный" pressed={bold()} onChange={setBold}>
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
        Иерархия в ките строится на ступенях серого, весе шрифта и hairline-границах, а не на
        цвете.
      </p>
    </div>
  );
}
