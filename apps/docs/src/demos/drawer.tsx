import {
  BottomSheetDialog,
  BottomSheetDialogClose,
  BottomSheetDialogContent,
  BottomSheetDialogDescription,
  BottomSheetDialogFooter,
  BottomSheetDialogHeader,
  BottomSheetDialogTitle,
  BottomSheetDialogTrigger,
} from "@stele-ui/ui";

export default function BottomSheetDialogDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <BottomSheetDialog>
        <BottomSheetDialogTrigger>The basket</BottomSheetDialogTrigger>
        <BottomSheetDialogContent>
          <BottomSheetDialogHeader>
            <BottomSheetDialogTitle>The basket</BottomSheetDialogTitle>
            <BottomSheetDialogDescription>
              Pull the panel down to close.
            </BottomSheetDialogDescription>
          </BottomSheetDialogHeader>
          <div class="grid gap-2">
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Button.tsx - 79 lines
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              card.tsx - 99 lines
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Dialog.tsx — 214 lines
            </span>
          </div>
          <BottomSheetDialogFooter>
            <BottomSheetDialogClose variant="ghost">Clear</BottomSheetDialogClose>
            <BottomSheetDialogClose variant="primary">Remove 3 Files</BottomSheetDialogClose>
          </BottomSheetDialogFooter>
        </BottomSheetDialogContent>
      </BottomSheetDialog>

      <BottomSheetDialog snapPoints={[0, 0.5, 1]} defaultSnapPoint={0.5}>
        <BottomSheetDialogTrigger variant="ghost">Assembly Log</BottomSheetDialogTrigger>
        <BottomSheetDialogContent class="h-[calc(100dvh-3rem)]">
          <BottomSheetDialogHeader>
            <BottomSheetDialogTitle>Assembly Log</BottomSheetDialogTitle>
            <BottomSheetDialogDescription>
              The panel opens at half the height and extends to full size.
            </BottomSheetDialogDescription>
          </BottomSheetDialogHeader>
          <p class="mono text-sm text-muted-foreground">· 0 errors · 1.4 s</p>
          <div class="self-start">
            <BottomSheetDialogClose>Close</BottomSheetDialogClose>
          </div>
        </BottomSheetDialogContent>
      </BottomSheetDialog>
    </div>
  );
}
