import { Save, Trash2, Upload } from "lucide-solid";
import { Tooltip, TooltipContent, TooltipTrigger } from "@stele-ui/ui";

export default function TooltipDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Tooltip>
        <TooltipTrigger aria-label="Сохранить" size="icon-sm">
          <Save class="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Сохранить — ⌘S</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger aria-label="Опубликовать" size="icon-sm" variant="ghost">
          <Upload class="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Опубликовать релиз</TooltipContent>
      </Tooltip>

      {/* Долгая задержка: подсказка не мешает, когда курсор просто проходит мимо. */}
      <Tooltip openDelay={500}>
        <TooltipTrigger variant="ghost">
          <Trash2 class="size-4" aria-hidden="true" />
          Удалить черновик
        </TooltipTrigger>
        <TooltipContent>Черновик исчезнет сразу — вернуть его будет нечем</TooltipContent>
      </Tooltip>
    </div>
  );
}
