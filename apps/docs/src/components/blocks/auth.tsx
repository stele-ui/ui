import { createSignal, createUniqueId, Match, Show, Switch } from "solid-js";
import { ArrowRight, Check, Mail } from "lucide-solid";
import { Button, Card, CardContent, Input, Label, cn, Tabs, TabsContent, TabsList, TabsTrigger } from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";
import { BlockHeader } from "./block-header";

function EmailForm(props: { locale: Locale; register?: boolean; inline?: boolean }) {
  const isRussian = props.locale === "ru";
  const id = createUniqueId();
  const [submitted, setSubmitted] = createSignal(false);

  return (
    <form
      class={cn(
        "mt-5 grid items-end gap-4",
        props.inline && (props.register
          ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]"
          : "lg:grid-cols-[minmax(0,1fr)_auto]"),
      )}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
      onInput={() => setSubmitted(false)}
    >
      <Show when={props.register}>
        <div class="space-y-2">
          <Label for={`${id}-name`}>{isRussian ? "Имя" : "Name"}</Label>
          <Input id={`${id}-name`} autocomplete="name" required />
        </div>
      </Show>
      <div class="space-y-2">
        <Label for={`${id}-email`}>{isRussian ? "Электронная почта" : "Email address"}</Label>
        <Input id={`${id}-email`} type="email" autocomplete="email" placeholder="name@example.com" required />
      </div>
      <Button type="submit" variant="primary" size="md" class="w-full">
        {props.register ? (isRussian ? "Создать аккаунт" : "Create account") : (isRussian ? "Получить ссылку" : "Get sign-in link")}
        <ArrowRight class="size-4" aria-hidden="true" />
      </Button>
      <p class="col-span-full text-sm text-muted-foreground" role="status">
        <Show
          when={submitted()}
          fallback={isRussian ? "Демонстрационная форма. Введённые данные остаются на этой странице." : "Demo form. Your entries stay on this page."}
        >
          <Check class="me-1 inline-block size-4" aria-hidden="true" />
          {isRussian ? "Демо завершено. Письмо не отправлено." : "Demo complete. No email was sent."}
        </Show>
      </p>
    </form>
  );
}

function AccessForm(props: { locale: Locale; invitation?: boolean; inline?: boolean }) {
  const isRussian = props.locale === "ru";
  return (
    <Tabs defaultValue={props.invitation ? "register" : "sign-in"} class="mt-5 gap-0">
      <TabsList
        variant={props.inline ? "pill" : "line"}
        aria-label={isRussian ? "Способ входа" : "Account access"}
        class={props.inline ? undefined : "grid w-full grid-cols-2"}
      >
        <TabsTrigger value="sign-in">{isRussian ? "Вход" : "Sign in"}</TabsTrigger>
        <TabsTrigger value="register">{isRussian ? "Регистрация" : "Sign up"}</TabsTrigger>
      </TabsList>
      <TabsContent value="sign-in"><EmailForm locale={props.locale} inline={props.inline} /></TabsContent>
      <TabsContent value="register"><EmailForm locale={props.locale} register inline={props.inline} /></TabsContent>
    </Tabs>
  );
}

export function AuthBlock(props: { locale: Locale; layout: string }) {
  const isRussian = props.locale === "ru";
  const instructions = isRussian
    ? "Используйте почту для доступа к рабочему пространству."
    : "Use your email to access the workspace.";

  return (
    <Switch>
      <Match when={props.layout === "invitation"}>
        <div class="overflow-hidden rounded-lg bg-background">
          <div class="plate-grid flex flex-col items-center gap-2 bg-banner px-4 pt-8 pb-16 text-center text-banner-foreground sm:pt-12 sm:pb-20">
            <span class="grid size-8 place-items-center rounded-xs border border-banner-muted font-mono" aria-hidden="true">F</span>
            <p class="font-bold">Fieldnote / Studio North</p>
          </div>
          <Card variant="bordered" class="relative mx-auto -mt-10 mb-6 w-[calc(100%-2rem)] max-w-md sm:mb-10">
            <CardContent class="p-4 sm:p-6">
              <h3 class="text-xl font-bold tracking-tight sm:text-2xl">{isRussian ? "Присоединяйтесь к Studio North" : "Join Studio North"}</h3>
              <p class="mt-2 text-sm text-muted-foreground">
                {isRussian ? "Создайте аккаунт в рабочем пространстве команды." : "Create your account in the team workspace."}
              </p>
              <AccessForm locale={props.locale} invitation />
            </CardContent>
          </Card>
        </div>
      </Match>
      <Match when={props.layout === "inline"}>
        <div class="overflow-hidden rounded-lg bg-background">
          <BlockHeader brand="Fieldnote" section={isRussian ? "Рабочее пространство" : "Workspace"} />
          <div class="px-3 py-8 sm:px-6 sm:py-12">
            <div class="mx-auto max-w-3xl">
              <div class="border-s-2 border-border-hover ps-3 sm:ps-4">
                <h3 class="text-2xl font-bold tracking-tight">{isRussian ? "Доступ к Fieldnote" : "Access Fieldnote"}</h3>
                <p class="mt-2 text-sm text-muted-foreground">{instructions}</p>
              </div>
              <AccessForm locale={props.locale} inline />
            </div>
          </div>
        </div>
      </Match>
      <Match when={props.layout === "split"}>
        <div class="grid overflow-hidden rounded-lg md:min-h-[34rem] md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
          <aside class="plate-grid flex flex-col justify-between gap-10 bg-banner p-5 text-banner-foreground md:p-8 lg:p-10">
            <div class="flex items-center gap-2 font-semibold">
              <span class="grid size-8 place-items-center rounded-xs border border-banner-muted font-mono" aria-hidden="true">F</span>
              Fieldnote
            </div>
            <div class="hidden max-w-sm md:block">
              <p class="text-3xl leading-tight font-bold tracking-tight lg:text-4xl">
                {isRussian ? "Заметки команды в одном месте" : "One home for your team’s notes"}
              </p>
              <p class="mt-4 max-w-xs text-base text-banner-muted">
                {isRussian ? "Собирайте идеи, решения и итоги встреч в общем рабочем пространстве." : "Keep ideas, decisions, and meeting notes in a shared workspace."}
              </p>
            </div>
          </aside>

          <div class="grid min-w-0 items-center p-4 sm:p-8">
            <div class="mx-auto w-full max-w-sm">
              <Mail class="mb-3 size-4 text-muted-foreground" aria-hidden="true" />
              <h3 class="text-2xl font-bold tracking-tight">{isRussian ? "Вход в Fieldnote" : "Access Fieldnote"}</h3>
              <p class="mt-2 text-sm text-muted-foreground">{instructions}</p>
              <AccessForm locale={props.locale} />
            </div>
          </div>
        </div>
      </Match>
    </Switch>
  );
}
