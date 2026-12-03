import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@stele-ui/ui";

export default function SheetDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Sheet>
        <SheetTrigger>Справа · 50%</SheetTrigger>
        <SheetContent side="right" size="half">
          <SheetHeader>
            <SheetTitle>Фильтры задач</SheetTitle>
            <SheetDescription>Отбор по статусу, метке и автору.</SheetDescription>
          </SheetHeader>
          <div class="grid gap-2">
            <span class="label-mono">Статус</span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Открытые — 12
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              В работе — 4
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Закрытые — 87
            </span>
          </div>
          <SheetFooter>
            <SheetClose variant="ghost">Сбросить</SheetClose>
            <SheetClose variant="primary">Применить</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger>Слева · по содержимому</SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Содержание отчёта</SheetTitle>
            <SheetDescription>Разделы еженедельного отчёта.</SheetDescription>
          </SheetHeader>
          <ul class="grid gap-2 text-sm">
            <li>Итоги недели</li>
            <li>Задачи в работе</li>
            <li>План на следующую неделю</li>
          </ul>
          <SheetFooter>
            <SheetClose>Готово</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger>Сверху · 50%</SheetTrigger>
        <SheetContent side="top" size="half">
          <SheetHeader>
            <SheetTitle>Расписание работ</SheetTitle>
            <SheetDescription>Обновление сервиса в субботу с 06:00 до 07:00.</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose>Понятно</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger>Снизу · 80%</SheetTrigger>
        <SheetContent side="bottom" size="wide">
          <SheetHeader>
            <SheetTitle>Журнал сборки</SheetTitle>
            <SheetDescription>Последние события проекта — панель выезжает снизу.</SheetDescription>
          </SheetHeader>
          <p class="mono text-sm text-muted-foreground">
            build · 81 компонент · 0 ошибок · 1.4 s
          </p>
          <SheetFooter>
            <SheetClose>Закрыть</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
