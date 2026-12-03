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
        <PopoverTrigger>Type of table</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Type of table</PopoverTitle>
            <PopoverDescription>The density of the lines and the visible columns.</PopoverDescription>
          </PopoverHeader>
          <div class="mt-3 grid gap-2">
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Compact — 32px
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Usually 44px
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Free — 56px
            </span>
          </div>
          <div class="mt-3 flex justify-end">
            <PopoverClose variant="primary">Apply</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>

      <Popover placement="bottom-start">
        <PopoverTrigger variant="ghost">Reference to component</PopoverTrigger>
        <PopoverContent class="w-96">
          <PopoverHeader>
            <PopoverTitle>Reference to component</PopoverTitle>
            <PopoverDescription>Leads to the component page with the current topic.</PopoverDescription>
          </PopoverHeader>
          <p class="mono mt-3 rounded-md border border-border bg-surface px-3 py-2 text-sm">
            https://stele-ui.dev/components/popover
          </p>
        </PopoverContent>
      </Popover>
    </div>
  );
}
