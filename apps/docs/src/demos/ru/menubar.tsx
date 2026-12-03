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
          Файл
        </MenubarTrigger>
        <MenubarContent class="w-56">
          <MenubarGroup>
            <MenubarLabel>Документ</MenubarLabel>
            <MenubarItem>
              <FilePlusCorner aria-hidden="true" />
              Новый компонент
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <FolderOpen aria-hidden="true" />
              Открыть реестр
              <MenubarShortcut>⌘O</MenubarShortcut>
            </MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarItem disabled>
            <RotateCcw aria-hidden="true" />
            Восстановить из истории
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">
            <Trash2 aria-hidden="true" />
            Удалить документ
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>
          <Pencil aria-hidden="true" />
          Правка
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <Undo2 aria-hidden="true" />
            Отменить
            <MenubarShortcut>⌘Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <Redo2 aria-hidden="true" />
            Повторить
            <MenubarShortcut>⇧⌘Z</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>
          <Eye aria-hidden="true" />
          Вид
        </MenubarTrigger>
        <MenubarContent class="w-52">
          <MenubarCheckboxItem checked={grid()} onChange={setGrid}>
            <MenubarItemIndicator>
              <Check class="size-4" aria-hidden="true" />
            </MenubarItemIndicator>
            Сетка 8px
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup value={zoom()} onChange={setZoom}>
            <MenubarRadioItem value="100">
              <MenubarItemIndicator>
                <Circle class="size-2 fill-current" aria-hidden="true" />
              </MenubarItemIndicator>
              Масштаб 100 %
            </MenubarRadioItem>
            <MenubarRadioItem value="150">
              <MenubarItemIndicator>
                <Circle class="size-2 fill-current" aria-hidden="true" />
              </MenubarItemIndicator>
              Масштаб 150 %
            </MenubarRadioItem>
            <MenubarRadioItem value="200">
              <MenubarItemIndicator>
                <Circle class="size-2 fill-current" aria-hidden="true" />
              </MenubarItemIndicator>
              Масштаб 200 %
            </MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Панели</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Токены</MenubarItem>
              <MenubarItem>Реестр</MenubarItem>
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
        <p class="text-sm text-muted-foreground">Компактный</p>
        <EditorMenubar size="sm" label="Компактное меню" />
      </div>
      <div class="grid gap-1">
        <p class="text-sm text-muted-foreground">Стандартный</p>
        <EditorMenubar size="md" label="Стандартное меню" />
      </div>
      <div class="grid gap-1">
        <p class="text-sm text-muted-foreground">Увеличенный</p>
        <EditorMenubar size="lg" label="Увеличенное меню" />
      </div>
    </div>
  );
}
