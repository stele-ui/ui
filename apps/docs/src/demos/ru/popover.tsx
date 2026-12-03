import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@stele-ui/ui";

export default function PopoverDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Popover>
        <PopoverTrigger>Вид таблицы</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Вид таблицы</PopoverTitle>
            <PopoverDescription>Плотность строк и видимые колонки.</PopoverDescription>
          </PopoverHeader>
          <div class="mt-3 grid gap-2">
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Компактно — 32px
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Обычно — 44px
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Свободно — 56px
            </span>
          </div>
          <div class="mt-3 flex justify-end">
            <PopoverClose variant="primary">Применить</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>

      <Popover placement="bottom-start">
        <PopoverTrigger variant="ghost">Ссылка на компонент</PopoverTrigger>
        <PopoverContent class="w-96">
          <PopoverHeader>
            <PopoverTitle>Ссылка на компонент</PopoverTitle>
            <PopoverDescription>Ведёт на страницу компонента с текущей темой.</PopoverDescription>
          </PopoverHeader>
          <p class="mono mt-3 rounded-md border border-border bg-surface px-3 py-2 text-sm">
            https://stele-ui.dev/components/popover
          </p>
        </PopoverContent>
      </Popover>
    </div>
  );
}
