import { Megaphone, Rocket } from "lucide-solid";
import { Banner, BannerDescription, BannerTitle, Button } from "@stele-ui/ui";

export default function BannerDemo() {
  return (
    <div class="flex w-full flex-col gap-4">
      {/* Слот под рекламу: тёмная плашка, действие справа, закрытие кнопкой. */}
      <Banner
        label="Рекламное место"
        icon={<Megaphone />}
        action={
          <Button size="sm" variant="secondary">
            Подробнее
          </Button>
        }
      >
        <BannerTitle>Здесь может быть ваша реклама</BannerTitle>
        <BannerDescription>
          Формат 970 × 90, без внешних скриптов и отслеживания.
        </BannerDescription>
      </Banner>

      <Banner label="Анонс" icon={<Rocket />}>
        <BannerTitle>Stele UI 0.2</BannerTitle>
        <BannerDescription>
          Добавлены статусы, метры и уведомления. Обновление без ломающих изменений.
        </BannerDescription>
      </Banner>

      {/* Узкая колонка: действие переезжает на вторую строку, а заголовок
          остаётся широким. Иконка держится первой строки, а не центра. */}
      <div class="w-72 rounded-md border border-dashed border-border p-3">
        <Banner
          label="Анонс в узкой колонке"
          icon={<Rocket />}
          action={
            <Button size="sm" variant="secondary">
              Что нового
            </Button>
          }
        >
          <BannerTitle>Релиз 0.2 уже в npm</BannerTitle>
          <BannerDescription>Плашка не выдавливает текст в столбик по слову.</BannerDescription>
        </Banner>
      </div>

      {/* Липкий вариант: прокрутка внутри блока, плашка держится у верха.
          Скругление и обрезку держит внешний контейнер — иначе углы плашки
          вылезали бы за радиус рамки. */}
      <div class="overflow-hidden rounded-md border border-border">
        <div class="h-40 overflow-y-auto">
          <Banner variant="sticky" label="Закреплённый анонс" icon={<Rocket />}>
            <BannerTitle>Плашка держится у верха</BannerTitle>
            <BannerDescription>Прокрутите блок — объявление останется на месте.</BannerDescription>
          </Banner>
          <div class="flex flex-col gap-3 p-4">
            <p class="m-0 text-sm text-muted-foreground">
              Вариант sticky держит плашку у верхней границы контейнера прокрутки.
            </p>
            <p class="m-0 text-sm text-muted-foreground">
              Содержимое под плашкой специально длинное, чтобы появилась прокрутка.
            </p>
            <p class="m-0 text-sm text-muted-foreground">
              Закрытая плашка исчезает из разметки целиком — она не занимает высоту.
            </p>
            <p class="m-0 text-sm text-muted-foreground">
              Для реального объявления достаточно передать свой onDismiss.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
