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
  const [chosen, setChosen] = createSignal("ничего не выбрано");

  const select = (value: string) => {
    setChosen(value);
    setOpen(false);
  };

  return (
    <div class="flex flex-col items-start gap-3">
      <Button onClick={() => setOpen(true)}>
        Открыть палитру
      </Button>
      <p class="text-sm text-muted-foreground">
        Выбрано: <span class="mono">{chosen()}</span>
      </p>

      <CommandDialog open={open()} onOpenChange={setOpen}>
        <CommandInput aria-label="Найти команду" placeholder="Найти компонент или действие…" />
        <CommandList class="max-h-112">
          <CommandEmpty>Ничего не нашлось — попробуйте другое слово</CommandEmpty>

          <CommandGroup heading="Оверлеи">
            <CommandItem keywords={["dialog", "модалка", "окно"]} onSelect={select}>
              Диалог
              <CommandShortcut>⌘D</CommandShortcut>
            </CommandItem>
            <CommandItem keywords={["sheet", "шторка", "панель"]} onSelect={select}>
              Шторка
            </CommandItem>
            <CommandItem keywords={["popover", "поповер"]} onSelect={select}>
              Поповер
            </CommandItem>
            <CommandItem keywords={["tooltip", "подсказка"]} onSelect={select}>
              Подсказка
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Меню">
            <CommandItem keywords={["dropdown", "выпадающее"]} onSelect={select}>
              Выпадающее меню
            </CommandItem>
            <CommandItem keywords={["context", "правый клик"]} onSelect={select}>
              Контекстное меню
            </CommandItem>
            <CommandItem keywords={["menubar", "строка"]} onSelect={select}>
              Строка меню
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Действия">
            <CommandItem keywords={["theme", "тёмная"]} onSelect={select}>
              Переключить тему
              <CommandShortcut>⌘J</CommandShortcut>
            </CommandItem>
            <CommandItem disabled keywords={["deploy", "релиз"]} onSelect={select}>
              Опубликовать релиз
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
