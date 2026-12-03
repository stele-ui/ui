import { Button, Toaster, toast } from "@stele-ui/ui";

export default function ToastDemo() {
  /** Three in a row: so you can see the pile and the limit of three notices on the screen. */
  const showStack = () => {
    toast({ title: "Saved", description: "The chin is updated at 2:32 p.m", variant: "success" });
    toast({
      title: "The place ends",
      description: "8% of the disk left, the assembly could fall.",
      variant: "warning",
    });
    toast({
      title: "Unable to save",
      description: "The server responded 503. Repeat the attempt.",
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
              title: "Saved",
              description: "The chin is updated at 2:32 p.m",
              variant: "success",
            })
          }
        >
          Success
        </Button>

        <Button
          onClick={() =>
            toast({
              title: "The place ends",
              description: "8% of the disk left, the assembly could fall.",
              variant: "warning",
            })
          }
        >
          Warning
        </Button>

        <Button
          variant="destructive"
          onClick={() =>
            toast({
              title: "Unable to save",
              description: "The server responded 503. Repeat the attempt.",
              variant: "destructive",
              duration: 8000,
            })
          }
        >
          Error
        </Button>

        <Button variant="outline" onClick={showStack}>
          Three at once
        </Button>

        <Button
          variant="ghost"
          onClick={() =>
            toast({
              title: "Index updated",
              description: "The background was over while you were reading the dock.",
              priority: "low",
            })
          }
        >
          Background notice
        </Button>

        <Button
          variant="ghost"
          onClick={() =>
            toast({
              title: "Import launched",
              description: "The notice will not close itself, except by button or Escape.",
              persistent: true,
            })
          }
        >
          No auto-covering
        </Button>

        <Button variant="link" onClick={() => toast.clear()}>
          Close All
        </Button>
      </div>

      <p class="m-0 text-sm text-muted-foreground">
        Stek lives in the lower right corner: no more than three notifications at the same time,
        Auto-opening is paused at orientation and focus, Escape closes
        Keyboard notice.
      </p>

      <Toaster />
    </div>
  );
}
