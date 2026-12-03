import { Button } from "@stele-ui/ui";
import { ArrowRight, Plus, Trash2 } from "lucide-solid";

export default function ButtonDemo() {
  return (
    <div class="flex flex-col gap-4">
      {/* The weight of action is not color, but inversion and frame. */}
      <div class="flex flex-wrap items-center gap-2">
        <Button variant="primary">Save</Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="secondary">Blackberries</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">What’s new?</Button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">Small</Button>
        <Button size="md">Normal</Button>
        <Button size="lg">Large</Button>
      </div>

      {/* The icon button is exactly the same height as the text button next to it:
          28 / 36 / 44 Iconka is 16px. */}
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">
          <Plus />
          New
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Create Record">
          <Plus />
        </Button>

        <Button size="md">
          <Plus />
          Create Project
        </Button>
        <Button variant="outline" size="icon" aria-label="Create Project">
          <Plus />
        </Button>

        <Button size="lg">
          Next
          <ArrowRight />
        </Button>
        <Button variant="outline" size="icon-lg" aria-label="Next">
          <ArrowRight />
        </Button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button disabled>Not available</Button>
        <Button variant="primary" disabled>
          Save
        </Button>
        <Button variant="destructive" size="icon" disabled aria-label="Remove entry">
          <Trash2 />
        </Button>
      </div>

      {/* Narrow container: signature is cut with a laceration, not out of the way
          The button does not compress itself(`shrink-0`) and does not carry the text —
          So the width limits the container, and the signature lives in `truncate`. */}
      <div class="flex w-56 flex-col gap-2">
        <Button variant="outline" class="min-w-0 shrink">
          <span class="truncate">Export All Records</span>
        </Button>
        <Button variant="primary" class="w-full">
          download
        </Button>
      </div>
    </div>
  );
}
