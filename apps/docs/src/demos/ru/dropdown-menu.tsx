import { Check, Circle } from "lucide-solid";
import { createSignal } from "solid-js";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@stele-ui/ui";

export default function DropdownMenuDemo() {
  const [grid, setGrid] = createSignal(true);
  const [density, setDensity] = createSignal("normal");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Действия</DropdownMenuTrigger>
      <DropdownMenuContent class="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Компонент</DropdownMenuLabel>
          <DropdownMenuItem>
            Открыть исходник
            <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Скопировать имя
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuCheckboxItem checked={grid()} onChange={setGrid}>
          <DropdownMenuItemIndicator>
            <Check class="size-4" aria-hidden="true" />
          </DropdownMenuItemIndicator>
          Показывать сетку
        </DropdownMenuCheckboxItem>

        <DropdownMenuSeparator />

        <DropdownMenuRadioGroup value={density()} onChange={setDensity}>
          <DropdownMenuRadioItem value="compact">
            <DropdownMenuItemIndicator>
              <Circle class="size-2 fill-current" aria-hidden="true" />
            </DropdownMenuItemIndicator>
            Компактно
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="normal">
            <DropdownMenuItemIndicator>
              <Circle class="size-2 fill-current" aria-hidden="true" />
            </DropdownMenuItemIndicator>
            Обычно
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="loose">
            <DropdownMenuItemIndicator>
              <Circle class="size-2 fill-current" aria-hidden="true" />
            </DropdownMenuItemIndicator>
            Свободно
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Экспорт</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>В PNG</DropdownMenuItem>
            <DropdownMenuItem>В SVG</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Другие форматы</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>В PDF</DropdownMenuItem>
                <DropdownMenuItem disabled>В Figma</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuItem disabled>
          Архивировать
          <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" inset>
          Удалить проект
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
