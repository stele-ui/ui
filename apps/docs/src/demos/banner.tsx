import { Megaphone, Rocket } from "lucide-solid";
import { Banner, BannerDescription, BannerTitle, Button } from "@stele-ui/ui";

export default function BannerDemo() {
  return (
    <div class="flex w-full flex-col gap-4">
      {/* The commercial slot: dark cap, right action, button closing. */}
      <Banner
        label="Promotional space"
        icon={<Megaphone />}
        action={
          <Button size="sm" variant="secondary">
            More detailed
          </Button>
        }
      >
        <BannerTitle>This could be your ad</BannerTitle>
        <BannerDescription>
          970 x 90 format, no external scripts and no tracking.
        </BannerDescription>
      </Banner>

      <Banner label="Announce" icon={<Rocket />}>
        <BannerTitle>Stele UI 0.2</BannerTitle>
        <BannerDescription>
          Status, meter and notification added. Update without breakable changes.
        </BannerDescription>
      </Banner>

      {/* Narrow column: action moves to second line and title
          The icon holds the first line, not the center. */}
      <div class="w-72 rounded-md border border-dashed border-border p-3">
        <Banner
          label="A short column"
          icon={<Rocket />}
          action={
            <Button size="sm" variant="secondary">
              What’s new?
            </Button>
          }
        >
          <BannerTitle>The 0.2 is already in npm</BannerTitle>
          <BannerDescription>The sniff doesn’t stick the text in a column by word.</BannerDescription>
        </Banner>
      </div>

      {/* Sticking inside the block, the cap holding at the top.
          Rounding and trimming holds the outer container — otherwise the corners of the cap
          We’d be out of range. */}
      <div class="overflow-hidden rounded-md border border-border">
        <div class="h-40 overflow-y-auto">
          <Banner variant="sticky" label="A fixed announcement" icon={<Rocket />}>
            <BannerTitle>The cap is held at the top</BannerTitle>
            <BannerDescription>You roll the block, the ad stays in place.</BannerDescription>
          </Banner>
          <div class="flex flex-col gap-3 p-4">
            <p class="m-0 text-sm text-muted-foreground">
              Sticky’s option holds a cap at the top of the roll-out container.
            </p>
            <p class="m-0 text-sm text-muted-foreground">
              The contents under the flat are especially long to produce a spin.
            </p>
            <p class="m-0 text-sm text-muted-foreground">
              The closed cap disappears from the mark, not taking up heights.
            </p>
            <p class="m-0 text-sm text-muted-foreground">
              It’s enough to give your onDismiss to make a real announcement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
