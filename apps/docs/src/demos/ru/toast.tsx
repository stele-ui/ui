import { Button, Toaster, toast } from "@stele-ui/ui";

export default function ToastDemo() {
  /** Три подряд: так видно и стопку, и предел в три уведомления на экране. */
  const showStack = () => {
    toast({ title: "Сохранено", description: "Черновик обновлён в 14:32", variant: "success" });
    toast({
      title: "Заканчивается место",
      description: "Осталось 8% диска — сборки могут упасть.",
      variant: "warning",
    });
    toast({
      title: "Не удалось сохранить",
      description: "Сервер ответил 503. Повторите попытку.",
      variant: "destructive",
    });
  };

  return (
    <div class="flex w-full max-w-2xl flex-col gap-4">
      <div class="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          onClick={() =>
            toast({
              title: "Сохранено",
              description: "Черновик обновлён в 14:32",
              variant: "success",
            })
          }
        >
          Успех
        </Button>

        <Button
          onClick={() =>
            toast({
              title: "Заканчивается место",
              description: "Осталось 8% диска — сборки могут упасть.",
              variant: "warning",
            })
          }
        >
          Предупреждение
        </Button>

        <Button
          variant="destructive"
          onClick={() =>
            toast({
              title: "Не удалось сохранить",
              description: "Сервер ответил 503. Повторите попытку.",
              variant: "destructive",
              duration: 8000,
            })
          }
        >
          Ошибка
        </Button>

        <Button variant="outline" onClick={showStack}>
          Три сразу
        </Button>

        <Button
          variant="ghost"
          onClick={() =>
            toast({
              title: "Индекс обновлён",
              description: "Фоновая задача завершилась, пока вы читали доку.",
              priority: "low",
            })
          }
        >
          Фоновое уведомление
        </Button>

        <Button
          variant="ghost"
          onClick={() =>
            toast({
              title: "Импорт запущен",
              description: "Уведомление не закроется само — только кнопкой или Escape.",
              persistent: true,
            })
          }
        >
          Без авто-скрытия
        </Button>

        <Button variant="link" onClick={() => toast.clear()}>
          Закрыть все
        </Button>
      </div>

      <p class="m-0 text-sm text-muted-foreground">
        Стек живёт в правом нижнем углу: не больше трёх уведомлений одновременно,
        авто-скрытие ставится на паузу при наведении и фокусе, Escape закрывает
        уведомление с клавиатуры.
      </p>

      <Toaster />
    </div>
  );
}
