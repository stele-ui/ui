import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

/**
 * Ритм текста (шаг 20px между блоками, квадратные
 * маркеры 4×4px, `blockquote` с границей 2px, инлайновый `code` на `--tag-bg`),
 * но базовый кегль — 14px кита: ниже 14px в Stele UI не опускается ничто,
 * выше — только заголовки.
 *
 * Стили потомков записаны arbitrary-вариантами: `theme.css` — зона лида, и
 * утилиту `prose` туда не добавить. Кегль `h3` живёт токеном `--text-h3`
 * (17px) — магического числа в компоненте нет.
 *
 * Шкала заголовков упирается в пол кегля: `h1`–`h3` растут (24/20/17px), а
 * `h4`–`h6` остаются 14px и различаются весом и цветом, а не размером —
 * иначе пришлось бы опускаться ниже 14px.
 */
export const typographyClass = cn(
  "text-sm leading-[1.7] break-words text-foreground",
  // Вертикальный ритм: один шаг прозы между любыми соседними блоками.
  "[&>*+*]:mt-5",
  // Первый блок не отрывается от верхней кромки: 44px от `h2` в начале
  // статьи — дыра, а не воздух.
  "[&>*:first-child]:mt-0",
  // После заголовка текст стоит ближе к нему, чем блоки друг к другу.
  "[&_:is(h1,h2,h3,h4,h5,h6)+:is(p,ul,ol,blockquote,pre,table,figure)]:mt-2.5",
  // Заголовки: чем выше уровень, тем больше воздуха сверху.
  "[&_h1]:mt-12 [&_h1]:scroll-mt-header [&_h1]:text-balance [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:tracking-[-0.01em]",
  "[&_h2]:mt-11 [&_h2]:scroll-mt-header [&_h2]:text-balance [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-[-0.01em]",
  "[&_h3]:mt-8 [&_h3]:scroll-mt-header [&_h3]:text-balance [&_h3]:text-h3 [&_h3]:font-bold",
  "[&_h4]:mt-6 [&_h4]:scroll-mt-header [&_h4]:text-sm [&_h4]:font-bold",
  "[&_h5]:mt-5 [&_h5]:scroll-mt-header [&_h5]:text-sm [&_h5]:font-semibold",
  "[&_h6]:mt-5 [&_h6]:scroll-mt-header [&_h6]:text-sm [&_h6]:font-semibold [&_h6]:text-muted-foreground",
  // Ссылки: подчёркивание цветом --muted-foreground, на hover — цветом текста.
  "[&_a]:text-foreground [&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-[3px]",
  "[&_a]:transition-colors [&_a]:duration-fast [&_a:hover]:decoration-foreground",
  "[&_strong]:font-semibold",
  // Списки: у маркированного маркер — квадрат 4×4px.
  // Отступы логические (`ps-*`, `start-*`): в RTL список разворачивается сам.
  "[&_ul]:flex [&_ul]:list-none [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:ps-0",
  "[&_ul>li]:relative [&_ul>li]:ps-[18px]",
  "[&_ul>li]:before:absolute [&_ul>li]:before:start-0.5 [&_ul>li]:before:top-[11px]",
  "[&_ul>li]:before:size-1 [&_ul>li]:before:bg-muted-foreground [&_ul>li]:before:content-['']",
  "[&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:ps-[22px]",
  "[&_ol>li]:marker:text-muted-foreground",
  // Вложенный список возвращаем на ступень вправо: без этого он читается
  // как продолжение внешнего.
  "[&_li>ul]:ps-[22px]",
  // Цитата: граница 2px по логической оси.
  "[&_blockquote]:border-s-2 [&_blockquote]:border-foreground [&_blockquote]:ps-[18px] [&_blockquote]:py-1",
  "[&_blockquote]:not-italic [&_blockquote]:text-muted-foreground",
  // Инлайновый код — плашка --tag-bg; внутри <pre> плашку снимаем.
  "[&_code]:rounded-xs [&_code]:bg-tag [&_code]:px-[5px] [&_code]:py-px [&_code]:font-mono [&_code]:text-tag-foreground",
  // Блок кода: своя прокрутка, иначе длинная строка растягивает страницу.
  "[&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-border [&_pre]:bg-card [&_pre]:p-4",
  "[&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-[1.6]",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-foreground [&_pre_code]:whitespace-pre",
  "[&_img]:h-auto [&_img]:w-full [&_img]:rounded-md [&_img]:border [&_img]:border-border",
  "[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-border",
  // Клавиша в тексте — та же, что в компоненте Kbd: граница и нижняя грань 2px.
  "[&_kbd]:inline-block [&_kbd]:rounded-xs [&_kbd]:border [&_kbd]:border-border [&_kbd]:border-b-2",
  "[&_kbd]:bg-surface [&_kbd]:px-1.5 [&_kbd]:py-0.5 [&_kbd]:font-mono [&_kbd]:leading-normal [&_kbd]:text-muted-foreground",
  // Таблица: шапка — та же техподпись, что в компоненте Table (mono-капс на
  // --surface), а на узком экране таблица прокручивается, а не растягивает
  // страницу по горизонтали.
  "[&_table]:block [&_table]:w-full [&_table]:max-w-full [&_table]:overflow-x-auto",
  "[&_table]:border-collapse [&_table]:text-sm",
  "[&_th]:label-mono [&_th]:border-b [&_th]:border-border [&_th]:bg-surface [&_th]:px-3 [&_th]:py-2",
  "[&_th]:text-start [&_th]:whitespace-nowrap",
  "[&_td]:border-b [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_td]:text-start",
);

export type TypographyProps = ComponentProps<"div">;

/**
 * Типографический блок для текста статьи или описания страницы.
 *
 * @example
 * ```tsx
 * <Typography>
 *   <h2>Установка</h2>
 *   <p>Ставится одной командой.</p>
 * </Typography>
 * ```
 */
export function Typography(props: TypographyProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <div data-slot="typography" class={cn(typographyClass, local.class)} {...rest} />;
}
