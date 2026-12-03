import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
} from "@stele-ui/ui";

export default function DialogDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Dialog>
        <DialogTrigger>Стандартный</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Переименовать проект</DialogTitle>
            <DialogDescription>
              Имя видно в списке проектов, в ссылках и в истории коммитов.
            </DialogDescription>
          </DialogHeader>
          <div class="grid gap-1.5">
            <label class="label-mono" for="dialog-project-name">
              Имя проекта
            </label>
            <Input id="dialog-project-name" value="stele-ui" />
          </div>
          <DialogFooter>
            <DialogClose>Отмена</DialogClose>
            <DialogClose variant="primary">Сохранить</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger>Средний</DialogTrigger>
        <DialogContent size="medium">
          <DialogHeader>
            <DialogTitle>Пригласить в проект</DialogTitle>
            <DialogDescription>
              Коллега получит приглашение с выбранной ролью.
            </DialogDescription>
          </DialogHeader>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="grid gap-1.5">
              <span class="label-mono">Рабочая почта</span>
              <Input type="email" placeholder="name@example.com" />
            </label>
            <label class="grid gap-1.5">
              <span class="label-mono">Роль</span>
              <select class="h-control-md rounded-md border border-input bg-card px-3 text-sm">
                <option>Редактор</option>
                <option>Наблюдатель</option>
              </select>
            </label>
          </div>
          <DialogFooter>
            <DialogClose>Отмена</DialogClose>
            <DialogClose variant="primary">Пригласить</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger>Широкий</DialogTrigger>
        <DialogContent size="wide">
          <DialogHeader>
            <DialogTitle>Сравнить версии отчёта</DialogTitle>
            <DialogDescription>Изменения за неделю по двум версиям.</DialogDescription>
          </DialogHeader>
          <div class="grid gap-3 sm:grid-cols-2">
            <section class="grid gap-2 rounded-md border border-border bg-card p-4">
              <h3 class="font-bold">Предыдущая версия</h3>
              <p class="text-muted-foreground">12 завершённых задач</p>
            </section>
            <section class="grid gap-2 rounded-md border border-border bg-card p-4">
              <h3 class="font-bold">Текущая версия</h3>
              <p class="text-muted-foreground">18 завершённых задач</p>
            </section>
          </div>
          <DialogFooter>
            <DialogClose>Закрыть сравнение</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
