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
        <BottomSheetDialogTrigger>Корзина</BottomSheetDialogTrigger>
        <BottomSheetDialogContent>
          <BottomSheetDialogHeader>
            <BottomSheetDialogTitle>Корзина</BottomSheetDialogTitle>
            <BottomSheetDialogDescription>
              Потяните панель вниз, чтобы закрыть.
            </BottomSheetDialogDescription>
          </BottomSheetDialogHeader>
          <div class="grid gap-2">
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              button.tsx — 79 строк
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              card.tsx — 99 строк
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              dialog.tsx — 214 строк
            </span>
          </div>
          <BottomSheetDialogFooter>
            <BottomSheetDialogClose variant="ghost">Очистить</BottomSheetDialogClose>
            <BottomSheetDialogClose variant="primary">Удалить 3 файла</BottomSheetDialogClose>
          </BottomSheetDialogFooter>
        </BottomSheetDialogContent>
      </BottomSheetDialog>

      <BottomSheetDialog snapPoints={[0, 0.5, 1]} defaultSnapPoint={0.5}>
        <BottomSheetDialogTrigger variant="ghost">Журнал сборки</BottomSheetDialogTrigger>
        <BottomSheetDialogContent class="h-[calc(100dvh-3rem)]">
          <BottomSheetDialogHeader>
            <BottomSheetDialogTitle>Журнал сборки</BottomSheetDialogTitle>
            <BottomSheetDialogDescription>
              Панель открывается на половину высоты и тянется до полного размера.
            </BottomSheetDialogDescription>
          </BottomSheetDialogHeader>
          <p class="mono text-sm text-muted-foreground">build · 81 компонент · 0 ошибок · 1.4 s</p>
          <div class="self-start">
            <BottomSheetDialogClose>Закрыть</BottomSheetDialogClose>
          </div>
        </BottomSheetDialogContent>
      </BottomSheetDialog>
    </div>
  );
}
