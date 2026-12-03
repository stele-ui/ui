import { Button } from "@stele-ui/ui";
import { ArrowRight, Plus, Trash2 } from "lucide-solid";

export default function ButtonDemo() {
  return (
    <div class="flex flex-col gap-4">
      {/* Вес действия задаёт не цвет, а инверсия и рамка. */}
      <div class="flex flex-wrap items-center gap-2">
        <Button variant="primary">Сохранить</Button>
        <Button variant="outline">Отмена</Button>
        <Button variant="secondary">Черновик</Button>
        <Button variant="ghost">Пропустить</Button>
        <Button variant="destructive">Удалить</Button>
        <Button variant="link">Что нового</Button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">Маленькая</Button>
        <Button size="md">Обычная</Button>
        <Button size="lg">Крупная</Button>
      </div>

      {/* Иконочная кнопка ровно той же высоты, что и текстовая рядом с ней:
          28 / 36 / 44. Иконка внутри — 16px. */}
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">
          <Plus />
          Создать
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Создать запись">
          <Plus />
        </Button>

        <Button size="md">
          <Plus />
          Создать проект
        </Button>
        <Button variant="outline" size="icon" aria-label="Создать проект">
          <Plus />
        </Button>

        <Button size="lg">
          Дальше
          <ArrowRight />
        </Button>
        <Button variant="outline" size="icon-lg" aria-label="Дальше">
          <ArrowRight />
        </Button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button disabled>Недоступна</Button>
        <Button variant="primary" disabled>
          Сохранить
        </Button>
        <Button variant="destructive" size="icon" disabled aria-label="Удалить запись">
          <Trash2 />
        </Button>
      </div>

      {/* Узкий контейнер: подпись обрезается многоточием, а не вылезает за
          карточку. Кнопка не сжимается сама (`shrink-0`) и не переносит текст —
          поэтому ширину ограничивает контейнер, а подпись живёт в `truncate`. */}
      <div class="flex w-56 flex-col gap-2">
        <Button variant="outline" class="min-w-0 shrink">
          <span class="truncate">Экспортировать все записи</span>
        </Button>
        <Button variant="primary" class="w-full">
          Скачать
        </Button>
      </div>
    </div>
  );
}
