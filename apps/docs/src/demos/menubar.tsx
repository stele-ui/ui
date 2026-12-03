import {
  Check, Circle, Eye, File, FilePlusCorner, FolderOpen, Pencil, Redo2, RotateCcw, Trash2, Undo2,
} from "lucide-solid";
import { createSignal } from "solid-js";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarItemIndicator,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  type MenubarProps,
} from "@stele-ui/ui";

function EditorMenubar(props: { size: MenubarProps["size"]; label: string }) {
  const [grid, setGrid] = createSignal(true);
  const [zoom, setZoom] = createSignal("100");

  return (
    <Menubar size={props.size} aria-label={props.label}>
      <MenubarMenu>
        <MenubarTrigger>
          <File aria-hidden="true" />
          File
        </MenubarTrigger>
        <MenubarContent class="w-56">
          <MenubarGroup>
            <MenubarLabel>Document</MenubarLabel>
            <MenubarItem>
              <FilePlusCorner aria-hidden="true" />
              New component
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <FolderOpen aria-hidden="true" />
              Open the register
              <MenubarShortcut>⌘O</MenubarShortcut>
            </MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarItem disabled>
            <RotateCcw aria-hidden="true" />
            Re-establish History
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">
            <Trash2 aria-hidden="true" />
            Remove Document
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>
          <Pencil aria-hidden="true" />
          Edit
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <Undo2 aria-hidden="true" />
            Cancel
            <MenubarShortcut>⌘Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <Redo2 aria-hidden="true" />
            Retry
            <MenubarShortcut>⇧⌘Z</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>
          <Eye aria-hidden="true" />
          View
        </MenubarTrigger>
        <MenubarContent class="w-52">
          <MenubarCheckboxItem checked={grid()} onChange={setGrid}>
            <MenubarItemIndicator>
              <Check class="size-4" aria-hidden="true" />
            </MenubarItemIndicator>
            8px grid
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup value={zoom()} onChange={setZoom}>
            <MenubarRadioItem value="100">
              <MenubarItemIndicator>
                <Circle class="size-2 fill-current" aria-hidden="true" />
              </MenubarItemIndicator>
              Scale 100%
            </MenubarRadioItem>
            <MenubarRadioItem value="150">
              <MenubarItemIndicator>
                <Circle class="size-2 fill-current" aria-hidden="true" />
              </MenubarItemIndicator>
              Scale 150 %
            </MenubarRadioItem>
            <MenubarRadioItem value="200">
              <MenubarItemIndicator>
                <Circle class="size-2 fill-current" aria-hidden="true" />
              </MenubarItemIndicator>
              Scale 200 %
            </MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Panels</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Tokens</MenubarItem>
              <MenubarItem>Registry</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

export default function MenubarDemo() {
  return (
    <div class="grid justify-items-start gap-4">
      <div class="grid gap-1">
        <p class="text-sm text-muted-foreground">Compact</p>
        <EditorMenubar size="sm" label="Compact menu" />
      </div>
      <div class="grid gap-1">
        <p class="text-sm text-muted-foreground">Standard</p>
        <EditorMenubar size="md" label="Standard menu" />
      </div>
      <div class="grid gap-1">
        <p class="text-sm text-muted-foreground">Increased</p>
        <EditorMenubar size="lg" label="The Enlarged menu" />
      </div>
    </div>
  );
}
