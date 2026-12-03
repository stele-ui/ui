import { Checkbox, CheckboxControl, CheckboxIndicator, Input, Label } from "@stele-ui/ui";

export default function LabelDemo() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <div class="flex flex-col gap-2">
        <Label for="label-demo-nick">Nick’s on the set</Label>
        <Input id="label-demo-nick" placeholder="stele" />
      </div>

      {/* Chefbox string: `for` The tags look at id counterol, so click on
          text changes the flag, like the native `<input>`. */}
      <div class="flex items-start gap-2">
        <Checkbox id="label-demo-terms">
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
        </Checkbox>
        <div class="flex flex-col gap-1 pt-0.5">
          <Label for="label-demo-terms">Accepted</Label>
          <span class="text-sm text-muted-foreground">You can recall in profile settings.</span>
        </div>
      </div>
    </div>
  );
}
