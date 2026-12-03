import { Checkbox, CheckboxControl, CheckboxIndicator, Input, Label } from "@stele-ui/ui";

export default function LabelDemo() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <div class="flex flex-col gap-2">
        <Label for="label-demo-nick">Ник на площадке</Label>
        <Input id="label-demo-nick" placeholder="stele" />
      </div>

      {/* Строка чекбокса: `for` метки смотрит на id контрола, поэтому клик по
          тексту переключает флажок — как у нативного `<input>`. */}
      <div class="flex items-start gap-2">
        <Checkbox id="label-demo-terms">
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
        </Checkbox>
        <div class="flex flex-col gap-1 pt-0.5">
          <Label for="label-demo-terms">Согласен с условиями</Label>
          <span class="text-sm text-muted-foreground">Можно отозвать в настройках профиля.</span>
        </div>
      </div>
    </div>
  );
}
