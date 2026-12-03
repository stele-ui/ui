import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  ClipboardPaste,
  Copy,
  RotateCcw,
  Trash2,
} from "lucide-solid";
import { createSignal } from "solid-js";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@stele-ui/ui";

export default function ContextMenuDemo() {
  const [outline, setOutline] = createSignal(true);

  return (
    <ContextMenu>
      <ContextMenuTrigger class="flex h-32 items-center justify-center">
        Правый клик по этой области — или Shift+F10 с клавиатуры
      </ContextMenuTrigger>
      <ContextMenuContent class="w-64 max-w-[calc(100vw-2rem)]">
        <ContextMenuItem icon={<Copy />}>
          Копировать стиль
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem icon={<ClipboardPaste />}>
          Вставить
          <ContextMenuShortcut>⌘V</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={outline()} onChange={setOutline}>
          <ContextMenuItemIndicator>
            <Check class="size-4" aria-hidden="true" />
          </ContextMenuItemIndicator>
          Показывать границы
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger icon={<AlignCenter />}>Выровнять</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem icon={<AlignLeft />}>По левому краю</ContextMenuItem>
            <ContextMenuItem icon={<AlignCenter />}>По центру</ContextMenuItem>
            <ContextMenuItem icon={<AlignRight />}>По правому краю</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem icon={<RotateCcw />} disabled>
          Сбросить переопределения
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" icon={<Trash2 />}>
          Удалить слой
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
