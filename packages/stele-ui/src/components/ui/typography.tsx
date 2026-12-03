import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

/**
 * Shared prose styles for headings, lists, quotations, and inline code.
 * The h3 token keeps its size consistent with the documentation. Smaller
 * headings use weight and color to preserve the kit’s 14px minimum.
 */
export const typographyClass = cn(
  "text-sm leading-[1.7] wrap-break-word text-foreground",
  // Vertical rhythm: One step of the prose between any adjacent blocks.
  "[&>*+*]:mt-5",
  // First block does not separate from top edge: 44px `h2` at the beginning
  // The articles are a hole, not air.
  "[&>*:first-child]:mt-0",
  // After the title, the text is closer to it than the blocks to each other.
  "[&_:is(h1,h2,h3,h4,h5,h6)+:is(p,ul,ol,blockquote,pre,table,figure)]:mt-2.5",
  // Headings: The higher the level, the more air on top.
  "[&_h1]:mt-12 [&_h1]:scroll-mt-header [&_h1]:text-balance [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:tracking-[-0.01em]",
  "[&_h2]:mt-11 [&_h2]:scroll-mt-header [&_h2]:text-balance [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-[-0.01em]",
  "[&_h3]:mt-8 [&_h3]:scroll-mt-header [&_h3]:text-balance [&_h3]:text-h3 [&_h3]:font-bold",
  "[&_h4]:mt-6 [&_h4]:scroll-mt-header [&_h4]:text-sm [&_h4]:font-bold",
  "[&_h5]:mt-5 [&_h5]:scroll-mt-header [&_h5]:text-sm [&_h5]:font-semibold",
  "[&_h6]:mt-5 [&_h6]:scroll-mt-header [&_h6]:text-sm [&_h6]:font-semibold [&_h6]:text-muted-foreground",
  // References: Color --muted-foreground, on the hover, text color.
  "[&_a]:text-foreground [&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-[3px]",
  "[&_a]:transition-colors [&_a]:duration-fast [&_a:hover]:decoration-foreground",
  "[&_strong]:font-semibold",
  // Use a square 4×4px marker for unordered lists.
  // The departures are logical (`ps-*`, `inset-s-*`): The list is turned into RTL.
  "[&_ul]:flex [&_ul]:list-none [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:ps-0",
  "[&_ul>li]:relative [&_ul>li]:ps-4.5",
  "[&_ul>li]:before:absolute [&_ul>li]:before:inset-s-0.5 [&_ul>li]:before:top-2.75",
  "[&_ul>li]:before:size-1 [&_ul>li]:before:bg-muted-foreground [&_ul>li]:before:content-['']",
  "[&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:ps-5.5",
  "[&_ol>li]:marker:text-muted-foreground",
  // The list is returned to the right: without it it is read
  // It’s like a continuation of the outside.
  "[&_li>ul]:ps-5.5",
  // Quote: line 2px on logical axis.
  "[&_blockquote]:border-s-2 [&_blockquote]:border-foreground [&_blockquote]:ps-4.5 [&_blockquote]:py-1",
  "[&_blockquote]:not-italic [&_blockquote]:text-muted-foreground",
  // Online code -- cap --tag-bg; inside <pre> Let’s get the coat off.
  "[&_code]:rounded-xs [&_code]:bg-tag [&_code]:px-1.25 [&_code]:py-px [&_code]:font-mono [&_code]:text-tag-foreground",
  // Code block: your own spin, otherwise the long line extends the page.
  "[&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-border [&_pre]:bg-card [&_pre]:p-4",
  "[&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-[1.6]",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-foreground [&_pre_code]:whitespace-pre",
  "[&_img]:h-auto [&_img]:w-full [&_img]:rounded-md [&_img]:border [&_img]:border-border",
  "[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-border",
  // The key in the text is the same as in the Kbd component: the boundary and the lower 2px.
  "[&_kbd]:inline-block [&_kbd]:rounded-xs [&_kbd]:border [&_kbd]:border-border [&_kbd]:border-b-2",
  "[&_kbd]:bg-surface [&_kbd]:px-1.5 [&_kbd]:py-0.5 [&_kbd]:font-mono [&_kbd]:leading-normal [&_kbd]:text-muted-foreground",
  // Table: The hat is the same as the one in the Table component
  // (surface) and the table on the narrow screen is rolled, not stretched
  // A page across the horizon.
  "[&_table]:block [&_table]:w-full [&_table]:max-w-full [&_table]:overflow-x-auto",
  "[&_table]:border-collapse [&_table]:text-sm",
  "[&_th]:label-mono [&_th]:border-b [&_th]:border-border [&_th]:bg-surface [&_th]:px-3 [&_th]:py-2",
  "[&_th]:text-start [&_th]:whitespace-nowrap",
  "[&_td]:border-b [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_td]:text-start",
);

export type TypographyProps = ComponentProps<"div">;

/**
 * Printing block for article text or page description.
 *
 * @example
 * ```tsx
 * <Typography>
 *   <h2>Installation</h2>
 *   <p>He’s a team.</p>
 * </Typography>
 * ```
 */
export function Typography(props: TypographyProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <div data-slot="typography" class={cn(typographyClass, local.class)} {...rest} />;
}
