import { CircleCheck, Info, ShieldAlert, TriangleAlert } from "lucide-solid";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Button,
} from "@stele-ui/ui";

export default function AlertDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-3">
      <Alert>
        <AlertIcon>
          <Info />
        </AlertIcon>
        <AlertTitle>Черновик сохранён</AlertTitle>
        <AlertDescription>
          Изменения видит только ваша команда — публикация не запущена.
        </AlertDescription>
      </Alert>

      <Alert variant="success">
        <AlertIcon>
          <CircleCheck />
        </AlertIcon>
        <AlertTitle>Сборка опубликована</AlertTitle>
        <AlertDescription>Версия 0.2 выложена на GitHub Pages за 42 секунды.</AlertDescription>
      </Alert>

      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlert />
        </AlertIcon>
        <AlertTitle>Заканчивается место на диске</AlertTitle>
        <AlertDescription>Осталось 8% — следующие сборки могут упасть.</AlertDescription>
        <AlertAction>
          <Button size="sm">Освободить</Button>
        </AlertAction>
      </Alert>

      <Alert variant="destructive">
        <AlertIcon>
          <ShieldAlert />
        </AlertIcon>
        <AlertTitle>Не удалось сохранить</AlertTitle>
        <AlertDescription>Сервер ответил 503. Проверьте соединение и повторите.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="destructive">
            Повторить
          </Button>
        </AlertAction>
      </Alert>

      {/* Узкий контейнер: действие уходит под текст и выравнивается по левому
          краю — иначе кнопка забирала бы половину ширины у заголовка. */}
      <div class="w-80 rounded-md border border-dashed border-border p-3">
        <Alert variant="warning">
          <AlertIcon>
            <TriangleAlert />
          </AlertIcon>
          <AlertTitle>Заканчивается место на диске</AlertTitle>
          <AlertDescription>Осталось 8% — следующие сборки могут упасть.</AlertDescription>
          <AlertAction>
            <Button size="sm">Освободить</Button>
          </AlertAction>
        </Alert>
      </div>
    </div>
  );
}
