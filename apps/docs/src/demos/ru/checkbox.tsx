import { createSignal } from "solid-js";
import {
  Checkbox,
  CheckboxControl,
  CheckboxDescription,
  CheckboxIndicator,
  CheckboxLabel,
} from "@stele-ui/ui";

/**
 * Настройки уведомлений: мастер-флажок со смешанным состоянием и два
 * подчинённых. Значение живёт в сигнале — так видно контролируемый режим.
 */
export default function CheckboxDemo() {
  const [news, setNews] = createSignal(true);
  const [digest, setDigest] = createSignal(false);

  const all = () => news() && digest();
  const mixed = () => news() !== digest();

  return (
    <div class="flex w-full max-w-md flex-col gap-4">
      <Checkbox
        checked={all()}
        indeterminate={mixed()}
        onChange={(value) => {
          setNews(value);
          setDigest(value);
        }}
      >
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Все уведомления</CheckboxLabel>
      </Checkbox>

      {/* Подпись и подсказка живут в своей колонке: корень флажка — строка. */}
      <div class="flex flex-col gap-3 pl-6">
        <Checkbox checked={news()} onChange={setNews}>
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
          <div class="grid gap-1">
            <CheckboxLabel>Новости продукта</CheckboxLabel>
            <CheckboxDescription>Релизы и изменения в API, раз в месяц.</CheckboxDescription>
          </div>
        </Checkbox>

        <Checkbox checked={digest()} onChange={setDigest}>
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
          <div class="grid gap-1">
            <CheckboxLabel>Дайджест по пятницам</CheckboxLabel>
            <CheckboxDescription>Пять ссылок по теме, без рекламы.</CheckboxDescription>
          </div>
        </Checkbox>
      </div>

      <p class="text-sm text-muted-foreground">
        Включено: {[news() && "новости", digest() && "дайджест"].filter(Boolean).join(", ") || "ничего"}
      </p>
    </div>
  );
}
