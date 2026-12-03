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
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent class="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Component</DropdownMenuLabel>
          <DropdownMenuItem>
            Open source
            <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Copy Name
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuCheckboxItem checked={grid()} onChange={setGrid}>
          <DropdownMenuItemIndicator>
            <Check class="size-4" aria-hidden="true" />
          </DropdownMenuItemIndicator>
          Show Grid
        </DropdownMenuCheckboxItem>

        <DropdownMenuSeparator />

        <DropdownMenuRadioGroup value={density()} onChange={setDensity}>
          <DropdownMenuRadioItem value="compact">
            <DropdownMenuItemIndicator>
              <Circle class="size-2 fill-current" aria-hidden="true" />
            </DropdownMenuItemIndicator>
            Compact
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="normal">
            <DropdownMenuItemIndicator>
              <Circle class="size-2 fill-current" aria-hidden="true" />
            </DropdownMenuItemIndicator>
            Usually
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="loose">
            <DropdownMenuItemIndicator>
              <Circle class="size-2 fill-current" aria-hidden="true" />
            </DropdownMenuItemIndicator>
            Free
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Exports</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>In PNG</DropdownMenuItem>
            <DropdownMenuItem>SVG</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Other formats</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>In PDF</DropdownMenuItem>
                <DropdownMenuItem disabled>In Figma</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuItem disabled>
          Archive
          <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" inset>
          Remove Project
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
