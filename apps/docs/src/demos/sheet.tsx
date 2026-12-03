import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@stele-ui/ui";

export default function SheetDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Sheet>
        <SheetTrigger>Right · 50%</SheetTrigger>
        <SheetContent side="right" size="half">
          <SheetHeader>
            <SheetTitle>Task Filters</SheetTitle>
            <SheetDescription>The selection by status, mark and author.</SheetDescription>
          </SheetHeader>
          <div class="grid gap-2">
            <span class="label-mono">Status</span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Open — 12
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Work — 4
            </span>
            <span class="rounded-md border border-border bg-card px-3 py-2 text-sm">
              Closed - 87
            </span>
          </div>
          <SheetFooter>
            <SheetClose variant="ghost">Reset</SheetClose>
            <SheetClose variant="primary">Apply</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger>Left · by contents</SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Report content</SheetTitle>
            <SheetDescription>Weekly report sections.</SheetDescription>
          </SheetHeader>
          <ul class="grid gap-2 text-sm">
            <li>Week Outcome</li>
            <li>Challenges in the work</li>
            <li>Next week’s plan</li>
          </ul>
          <SheetFooter>
            <SheetClose>Done</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger>Top 50 per cent</SheetTrigger>
        <SheetContent side="top" size="half">
          <SheetHeader>
            <SheetTitle>Timetable</SheetTitle>
            <SheetDescription>The service is updated on Saturday from 06:00 to 07:00.</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose>I see</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger>Below 80 per cent</SheetTrigger>
        <SheetContent side="bottom" size="wide">
          <SheetHeader>
            <SheetTitle>Assembly Log</SheetTitle>
            <SheetDescription>The latest events of the project are the bottom of the panel.</SheetDescription>
          </SheetHeader>
          <p class="mono text-sm text-muted-foreground">
            · 0 errors · 1.4 s
          </p>
          <SheetFooter>
            <SheetClose>Close</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
