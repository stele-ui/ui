import { For, Show } from "solid-js";
import { BookOpen, ChevronRight, KeyRound, Rocket } from "lucide-solid";
import { Badge, Callout, CalloutDescription, CalloutTitle, cn, CodeBlock, Tabs, TabsContent, TabsList, TabsTrigger } from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";
import { BlockHeader } from "./block-header";

const chapters = [
  {
    id: "quickstart",
    icon: Rocket,
    title: { ru: "Быстрый старт", canonical: "Quick start", en: "Quick start" },
    introduction: {
      ru: "Установите CLI и сделайте первое развёртывание из каталога проекта.",
      canonical: "Install the CLI and deploy your first build from your project directory.",
      en: "Install the CLI and deploy your first build from your project directory.",
    },
    steps: [
      { title: { ru: "Установите CLI", canonical: "Install the CLI", en: "Install the CLI" }, code: "npm install -g @relay-example/cli" },
      { title: { ru: "Создайте превью", canonical: "Create a preview", en: "Create a preview" }, code: "relay deploy --env preview" },
    ],
    note: {
      ru: "Команды в макете иллюстрируют интерфейс вымышленного сервиса.",
      canonical: "The sample commands illustrate the interface of a fictional service.",
      en: "The sample commands illustrate the interface of a fictional service.",
    },
  },
  {
    id: "auth",
    icon: KeyRound,
    title: { ru: "Аутентификация", canonical: "Authentication", en: "Authentication" },
    introduction: {
      ru: "Авторизуйтесь в CLI или передайте токен через переменную окружения в CI.",
      canonical: "Sign in to the CLI or pass an environment token in CI.",
      en: "Sign in to the CLI or pass an environment token in CI.",
    },
    steps: [
      { title: { ru: "Войдите в CLI", canonical: "Sign in to the CLI", en: "Sign in to the CLI" }, code: "relay login" },
      { title: { ru: "Проверьте доступ", canonical: "Verify access", en: "Verify access" }, code: "relay whoami" },
    ],
    note: {
      ru: "Храните токен в секретах CI, чтобы он не попал в репозиторий.",
      canonical: "Store the token in your CI secrets to keep it out of the repository.",
      en: "Store the token in your CI secrets to keep it out of the repository.",
    },
  },
  {
    id: "deployment",
    icon: BookOpen,
    title: { ru: "Развёртывание", canonical: "Deployments", en: "Deployments" },
    introduction: {
      ru: "Проверьте превью перед публикацией. После проверки продвиньте выбранную сборку в продакшен.",
      canonical: "Review a preview before releasing it. Once approved, promote that build to production.",
      en: "Review a preview before releasing it. Once approved, promote that build to production.",
    },
    steps: [
      { title: { ru: "Найдите сборку", canonical: "Find a build", en: "Find a build" }, code: "relay deployments list --env preview" },
      { title: { ru: "Опубликуйте сборку", canonical: "Promote the build", en: "Promote the build" }, code: "relay promote build_8f2a --to production" },
    ],
    note: {
      ru: "Идентификатор сборки берётся из вывода первой команды.",
      canonical: "Use the build identifier returned by the first command.",
      en: "Use the build identifier returned by the first command.",
    },
  },
];

export function DocumentationBlock(props: { locale: Locale; layout: string }) {
  const isRussian = props.locale === "ru";
  const handbook = props.layout === "handbook";
  const tutorial = props.layout === "tutorial";
  const reference = props.layout === "reference";
  const sectionName = isRussian ? "На этой странице" : "On this page";

  return (
    <>
      <BlockHeader brand="Relay Docs" section={isRussian ? "Руководство" : "Guide"}>
        <Badge variant="outline">CLI v2</Badge>
      </BlockHeader>
      <Tabs
        orientation={handbook ? "vertical" : "horizontal"}
        defaultValue="quickstart"
        class={cn(
          "min-h-96 min-w-0 gap-0",
          handbook && "grid md:grid-cols-[12.5rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]",
        )}
      >
        <div class={cn(
          "border-b border-border bg-background px-3 py-4 sm:px-5",
          handbook && "md:border-e md:border-b-0 md:px-4 md:py-6",
        )}>
          <div class={cn("label-mono", handbook ? "px-2 pb-2" : "pb-2")}>
            {isRussian ? "Работа с CLI" : "Using the CLI"}
          </div>
          <TabsList
            variant="pill"
            class={handbook ? "flex w-full flex-col items-stretch gap-1" : "flex flex-wrap overflow-visible"}
            aria-label={isRussian ? "Главы руководства" : "Guide chapters"}
          >
            <For each={chapters}>
              {(chapter) => (
                <TabsTrigger value={chapter.id} class="min-h-control-md justify-start text-start">
                  <chapter.icon class="size-4 shrink-0" aria-hidden="true" />
                  {chapter.title[props.locale]}
                </TabsTrigger>
              )}
            </For>
          </TabsList>
        </div>

        <For each={chapters}>
          {(chapter) => {
            const contents = () => (
              <nav
                aria-label={sectionName}
                class={handbook ? "hidden border-s border-border ps-4 lg:block" : "mt-5 border-y border-border py-3"}
              >
                <p class="mb-2 text-sm font-semibold">{sectionName}</p>
                <ul class={handbook ? "space-y-1" : "flex flex-wrap gap-x-4 gap-y-1"}>
                  <For each={chapter.steps}>
                    {(step, index) => (
                      <li>
                        <a
                          class="inline-flex min-h-control-xs items-center rounded-xs text-sm text-muted-foreground hover:text-foreground hover:underline"
                          href={`#relay-${chapter.id}-${index()}`}
                        >
                          {step.title[props.locale]}
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </nav>
            );

            return (
              <TabsContent value={chapter.id} class="min-w-0">
                <div class={cn(
                  "min-w-0 p-3 sm:p-6 lg:p-8",
                  handbook && "grid gap-4 lg:grid-cols-[minmax(0,1fr)_12rem] lg:gap-8",
                )}>
                  <article class={cn(
                    "min-w-0",
                    handbook && "max-w-2xl",
                    tutorial && "mx-auto max-w-2xl",
                    reference && "mx-auto max-w-5xl",
                  )}>
                    <Show when={handbook}>
                      <p class="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        CLI <ChevronRight class="size-4" aria-hidden="true" /> {chapter.title[props.locale]}
                      </p>
                    </Show>
                    <h3 class="text-2xl font-bold tracking-tight sm:text-3xl">{chapter.title[props.locale]}</h3>
                    <p class="mt-3 text-base text-muted-foreground">{chapter.introduction[props.locale]}</p>
                    <Show when={!handbook}>{contents()}</Show>

                    <div class={cn(
                      "mt-6",
                      handbook && "space-y-6",
                      tutorial && "space-y-5 border-s border-border ps-3 sm:ps-5",
                      reference && "divide-y divide-border rounded-md border border-border",
                    )}>
                      <For each={chapter.steps}>
                        {(step, index) => (
                          <section
                            id={`relay-${chapter.id}-${index()}`}
                            class={cn(
                              "min-w-0 scroll-mt-20",
                              reference && "grid items-center gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:p-4",
                            )}
                          >
                            <h4 class="mb-2 flex items-center gap-2 text-base font-semibold">
                              <Show when={tutorial}>
                                <span class="mono grid size-6 shrink-0 place-items-center rounded-xs bg-secondary" aria-hidden="true">{index() + 1}</span>
                              </Show>
                              {step.title[props.locale]}
                            </h4>
                            <CodeBlock filename="Terminal" language="sh" code={step.code} />
                          </section>
                        )}
                      </For>
                    </div>

                    <Callout class="mt-5">
                      <CalloutTitle>{isRussian ? "Примечание" : "Note"}</CalloutTitle>
                      <CalloutDescription>{chapter.note[props.locale]}</CalloutDescription>
                    </Callout>
                  </article>
                  <Show when={handbook}>{contents()}</Show>
                </div>
              </TabsContent>
            );
          }}
        </For>
      </Tabs>
    </>
  );
}
