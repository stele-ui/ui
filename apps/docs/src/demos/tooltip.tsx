import { Save, Trash2, Upload } from "lucide-solid";
import { Tooltip, TooltipContent, TooltipTrigger } from "@stele-ui/ui";

export default function TooltipDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Tooltip>
        <TooltipTrigger aria-label="Save" size="icon-sm">
          <Save class="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Save —</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger aria-label="Publish" size="icon-sm" variant="ghost">
          <Upload class="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Publish Release</TooltipContent>
      </Tooltip>

      {/* Long delay: The clue is not in the way of a crucifix just passing by. */}
      <Tooltip openDelay={500}>
        <TooltipTrigger variant="ghost">
          <Trash2 class="size-4" aria-hidden="true" />
          Remove Draft
        </TooltipTrigger>
        <TooltipContent>Blackberries disappear immediately, there’s nothing to return</TooltipContent>
      </Tooltip>
    </div>
  );
}
