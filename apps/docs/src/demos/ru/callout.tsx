import { Info, TriangleAlert } from "lucide-solid";
import { Callout, CalloutDescription, CalloutIcon, CalloutTitle } from "@stele-ui/ui";

export default function CalloutDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-4">
      <p class="m-0 text-sm text-muted-foreground">
        Лимит считается по активным задачам: архивные и черновики в него не попадают.
        Поэтому счётчик в шапке может отличаться от общего числа строк в таблице.
      </p>

      <Callout>
        <CalloutTitle>Как считается лимит</CalloutTitle>
        <CalloutDescription>
          Учитываются только активные задачи за последние 30 дней. Архив и черновики
          исключаются — иначе счётчик рос бы бесконечно.
        </CalloutDescription>
      </Callout>

      <Callout variant="warning">
        <CalloutIcon>
          <TriangleAlert />
        </CalloutIcon>
        <CalloutTitle>Врезка с иконкой</CalloutTitle>
        <CalloutDescription>
          Иконка здесь необязательна: по умолчанию врезка обходится без неё и не
          перебивает поток текста.
        </CalloutDescription>
      </Callout>

      <Callout variant="success">
        <CalloutIcon>
          <Info />
        </CalloutIcon>
        <CalloutTitle>Экспорт готов</CalloutTitle>
        <CalloutDescription>Файл появится в разделе «Загрузки» в течение минуты.</CalloutDescription>
      </Callout>

      {/* Узкая колонка: врезка остаётся плотным блоком — заголовок и текст
          держит сетка, а не отступы абзаца из типографики страницы. */}
      <div class="grid w-full max-w-sm grid-cols-1 gap-4 sm:grid-cols-2">
        <Callout variant="destructive">
          <CalloutTitle>Удаление необратимо</CalloutTitle>
          <CalloutDescription>Вместе с задачей уйдут вложения и история правок.</CalloutDescription>
        </Callout>

        <Callout>
          <CalloutIcon>
            <Info />
          </CalloutIcon>
          <CalloutTitle>Узкая колонка</CalloutTitle>
          <CalloutDescription>Заголовок и пояснение идут вплотную, без разрыва в полстроки.</CalloutDescription>
        </Callout>
      </div>
    </div>
  );
}
