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
        The right click in this area is either a Shift+F10 from the keyboard
      </ContextMenuTrigger>
      <ContextMenuContent class="w-64 max-w-[calc(100vw-2rem)]">
        <ContextMenuItem icon={<Copy />}>
          Copy style
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem icon={<ClipboardPaste />}>
          Insert
          <ContextMenuShortcut>⌘V</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={outline()} onChange={setOutline}>
          <ContextMenuItemIndicator>
            <Check class="size-4" aria-hidden="true" />
          </ContextMenuItemIndicator>
          Show Borders
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger icon={<AlignCenter />}>Fix</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem icon={<AlignLeft />}>Left edge</ContextMenuItem>
            <ContextMenuItem icon={<AlignCenter />}>Center</ContextMenuItem>
            <ContextMenuItem icon={<AlignRight />}>Right edge</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem icon={<RotateCcw />} disabled>
          Reset Redefinitions
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" icon={<Trash2 />}>
          Remove Layer
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
