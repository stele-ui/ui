import { FolderOpen, Inbox, Search } from "lucide-solid";
import { Button, Empty } from "@stele-ui/ui";

export default function EmptyDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-4">
      {/* Полный набор слотов: иконка, заголовок, описание, действие. */}
      <Empty
        icon={<Inbox />}
        title="Заявок пока нет"
        description="Отправьте первую заявку — она появится здесь вместе со статусом и историей."
        action={
          <>
            <Button variant="primary">Создать заявку</Button>
            <Button variant="ghost">Импортировать из CSV</Button>
          </>
        }
      />

      {/* Текст по умолчанию осмысленный: состояние объясняет себя без пропсов. */}
      <Empty size="sm" />

      {/* Результат поиска приезжает запросом уже после отрисовки, поэтому
          блок объявляет себя скринридеру через `announce`. */}
      <Empty
        size="sm"
        announce
        icon={<Search />}
        title="Ничего не найдено"
        description="Попробуйте изменить запрос или снять фильтр по дате."
        action={<Button size="sm">Сбросить фильтры</Button>}
      />

      <Empty
        size="sm"
        icon={<FolderOpen />}
        title="Папка пуста"
        description="Перетащите файлы сюда или выберите их вручную."
        action={<Button size="sm" variant="outline">Выбрать файлы</Button>}
      />
    </div>
  );
}
