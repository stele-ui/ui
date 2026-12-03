import { createSignal } from "solid-js";
import {
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@stele-ui/ui";

export default function CommandDemo() {
  const [open, setOpen] = createSignal(false);
  const [chosen, setChosen] = createSignal("Nothing is chosen");

  const select = (value: string) => {
    setChosen(value);
    setOpen(false);
  };

  return (
    <div class="flex flex-col items-start gap-3">
      <Button onClick={() => setOpen(true)}>
        Open the palette
      </Button>
      <p class="text-sm text-muted-foreground">
        Selected: <span class="mono">{chosen()}</span>
      </p>

      <CommandDialog open={open()} onOpenChange={setOpen}>
        <CommandInput aria-label="Find a team" placeholder="Find a component or action..." />
        <CommandList class="max-h-112">
          <CommandEmpty>Nothing, try another word</CommandEmpty>

          <CommandGroup heading="Overlays">
            <CommandItem keywords={["dialog", "Modular", "window"]} onSelect={select}>
              Dialogue
              <CommandShortcut>⌘D</CommandShortcut>
            </CommandItem>
            <CommandItem keywords={["sheet", "curtain", "Panel"]} onSelect={select}>
              Storm
            </CommandItem>
            <CommandItem keywords={["popover", "- I’m not sure"]} onSelect={select}>
              Trust me
            </CommandItem>
            <CommandItem keywords={["tooltip", "clue"]} onSelect={select}>
              A clue
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="The menu">
            <CommandItem keywords={["dropdown", "falling"]} onSelect={select}>
              The Drop-out menu
            </CommandItem>
            <CommandItem keywords={["context", "right click"]} onSelect={select}>
              Context menu
            </CommandItem>
            <CommandItem keywords={["menubar", "Line"]} onSelect={select}>
              menu line
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Actions">
            <CommandItem keywords={["theme", "dark"]} onSelect={select}>
              Change topic
              <CommandShortcut>⌘J</CommandShortcut>
            </CommandItem>
            <CommandItem disabled keywords={["deploy", "release"]} onSelect={select}>
              Publish Release
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
