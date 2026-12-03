import { Trash2 } from "lucide-solid";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@stele-ui/ui";

export default function AlertDialogDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <AlertDialog>
        <AlertDialogTrigger variant="destructive">Удалить проект</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Удалить проект «stele-ui»?</AlertDialogTitle>
            <AlertDialogDescription>
              Вместе с ним исчезнут 66 компонентов, реестр и настройки сборки. Восстановить
              не получится.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Удалить навсегда</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger>Опубликовать релиз</AlertDialogTrigger>
        <AlertDialogContent class="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Опубликовать 0.1.0?</AlertDialogTitle>
            <AlertDialogDescription>
              Пакет уйдёт в реестр и станет доступен всем проектам на SolidJS.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Не сейчас</AlertDialogCancel>
            <AlertDialogAction>Опубликовать</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
