import { Kbd, KbdGroup } from "@stele-ui/ui";

export default function KbdDemo() {
  return (
    <div class="flex flex-col gap-4 text-sm">
      <p class="flex items-center gap-2 text-muted-foreground">
        Палитра команд
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </p>
      <p class="flex items-center gap-2 text-muted-foreground">
        Запустить пример
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>Enter</Kbd>
        </KbdGroup>
      </p>
      <p class="flex items-center gap-2 text-muted-foreground">
        Закрыть диалог
        <Kbd>Esc</Kbd>
      </p>
    </div>
  );
}
