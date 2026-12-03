import { createMemo, createSignal, For, Show, type JSX } from "solid-js";

import {
  Badge,
  Bubble,
  BubbleContent,
  Button,
  ButtonGroup,
  Callout,
  CalloutDescription,
  CalloutTitle,
  Chart,
  cn,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Kbd,
  Message,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageTime,
  Meter,
  PromptInput,
  Slider,
  SliderFill,
  SliderLabel,
  SliderThumb,
  SliderTrack,
  SliderValueLabel,
  Stat,
  StatusDot,
  Switch,
  SwitchControl,
  SwitchDescription,
  SwitchLabel,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  Timeline,
  TimelineItem,
  Trace,
  TraceStep,
  type ChartPoint,
} from "@stele-ui/ui";

import type { Locale } from "../lib/i18n";
import { localizedHref } from "../lib/nav";
import { CodeBlock } from "./CodeBlock";

/* ────────────────────────────────────────────────────────────────────────────
   THE VITRINE IN THE MAIN

   Shows real components from `stele-ui` in action right on the first
   All the counters are interactive: tabs, tabs, tabs,
   Sliders, I.E. reasoning, prompt input field and graph.
   ──────────────────────────────────────────────────────────────────────────── */

type PeriodKey = "7d" | "30d" | "90d";

const HERO_SERIES: Record<
  PeriodKey,
  {
    requests: number;
    requestsDelta: number;
    latency: string;
    latencyDelta: number;
    points: Record<Locale, ChartPoint[]>;
  }
> = {
  "7d": {
    requests: 18420,
    requestsDelta: 12.4,
    latency: "42 ms",
    latencyDelta: -8.2,
    points: {
      ru: [
        { label: "Пн", value: 2100 },
        { label: "Вт", value: 2450 },
        { label: "Ср", value: 2380 },
        { label: "Чт", value: 2790 },
        { label: "Пт", value: 3120 },
        { label: "Сб", value: 2640 },
        { label: "Вс", value: 2940 },
      ],
      canonical: [
        { label: "Mon", value: 2100 },
        { label: "Tue", value: 2450 },
        { label: "Wed", value: 2380 },
        { label: "Thu", value: 2790 },
        { label: "Fri", value: 3120 },
        { label: "Sat", value: 2640 },
        { label: "Sun", value: 2940 },
      ],
      en: [
        { label: "Mon", value: 2100 },
        { label: "Tue", value: 2450 },
        { label: "Wed", value: 2380 },
        { label: "Thu", value: 2790 },
        { label: "Fri", value: 3120 },
        { label: "Sat", value: 2640 },
        { label: "Sun", value: 2940 },
      ],
    },
  },
  "30d": {
    requests: 74910,
    requestsDelta: 18.6,
    latency: "38 ms",
    latencyDelta: -11.5,
    points: {
      ru: [
        { label: "Н1", value: 15200 },
        { label: "Н2", value: 17800 },
        { label: "Н3", value: 19400 },
        { label: "Н4", value: 22510 },
      ],
      canonical: [
        { label: "W1", value: 15200 },
        { label: "W2", value: 17800 },
        { label: "W3", value: 19400 },
        { label: "W4", value: 22510 },
      ],
      en: [
        { label: "W1", value: 15200 },
        { label: "W2", value: 17800 },
        { label: "W3", value: 19400 },
        { label: "W4", value: 22510 },
      ],
    },
  },
  "90d": {
    requests: 219400,
    requestsDelta: 24.1,
    latency: "36 ms",
    latencyDelta: -14.0,
    points: {
      ru: [
        { label: "Сен", value: 64200 },
        { label: "Окт", value: 72800 },
        { label: "Ноя", value: 82400 },
      ],
      canonical: [
        { label: "Sep", value: 64200 },
        { label: "Oct", value: 72800 },
        { label: "Nov", value: 82400 },
      ],
      en: [
        { label: "Sep", value: 64200 },
        { label: "Oct", value: 72800 },
        { label: "Nov", value: 82400 },
      ],
    },
  },
};

const HERO_TSX_SNIPPET = `import { createSignal } from "solid-js";
import { Badge, Button, Card, Chart, Stat, Switch, SwitchControl, SwitchLabel } from "@stele-ui/ui";

export function ServiceCard() {
  const [cache, setCache] = createSignal(true);

  return (
    <Card variant="bordered" class="p-4">
      <div class="flex items-center justify-between">
        <Badge variant="success">Production</Badge>
        <Switch checked={cache()} onChange={setCache}>
          <SwitchControl />
          <SwitchLabel>Edge Cache</SwitchLabel>
        </Switch>
      </div>
      <Stat label="Throughput" value={18420} delta={12.4} />
      <Button variant="primary" size="sm">Deploy</Button>
    </Card>
  );
}`;

export type HeroWorkbenchProps = {
  locale: Locale;
  quickStartCode: string;
  base?: string;
};

export function HeroWorkbench(props: HeroWorkbenchProps): JSX.Element {
  const [tab, setTab] = createSignal<"preview" | "install" | "code">("preview");
  const [period, setPeriod] = createSignal<PeriodKey>("7d");
  const [cacheEnabled, setCacheEnabled] = createSignal(true);
  const [deployedCount, setDeployedCount] = createSignal(14);

  const isRu = () => props.locale === "ru";
  const currentData = createMemo(() => HERO_SERIES[period()]);
  const latencyValue = createMemo(() => {
    const base = period() === "7d" ? 42 : period() === "30d" ? 38 : 36;
    const adjusted = cacheEnabled() ? base : base + 19;
    return isRu() ? `${adjusted} мс` : `${adjusted} ms`;
  });

  const linkTo = (id: string) =>
    localizedHref(`components/${id}`, props.locale, props.base);

  return (
    <div class="flex min-w-0 flex-col overflow-hidden rounded-md border border-border bg-card">
      {/* Mode-shift panel cap */}
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3.5 py-2.5">
        <div class="flex items-center gap-2">
          <StatusDot status="online" label={isRu() ? "Активно" : "Live"} />
        </div>

        <div
          role="tablist"
          aria-label={isRu() ? "Режим предпросмотра" : "Workbench view"}
          class="flex items-center gap-1 rounded-md border border-border bg-card p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab() === "preview"}
            onClick={() => setTab("preview")}
            class={cn(
              "rounded-xs px-2.5 py-1 text-sm transition-colors duration-fast",
              tab() === "preview"
                ? "bg-secondary font-medium text-secondary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isRu() ? "Интерфейс" : "Live UI"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab() === "install"}
            onClick={() => setTab("install")}
            class={cn(
              "rounded-xs px-2.5 py-1 text-sm transition-colors duration-fast",
              tab() === "install"
                ? "bg-secondary font-medium text-secondary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isRu() ? "Установка" : "Install"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab() === "code"}
            onClick={() => setTab("code")}
            class={cn(
              "rounded-xs px-2.5 py-1 text-sm transition-colors duration-fast",
              tab() === "code"
                ? "bg-secondary font-medium text-secondary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            TSX
          </button>
        </div>
      </div>

      <Show when={tab() === "preview"}>
        <div class="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
          {/* Top line of status and period */}
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                {isRu() ? "В работе" : "Operational"}
              </Badge>
              <Badge variant="outline">release #{deployedCount()}</Badge>
            </div>

            <ButtonGroup
              aria-label={isRu() ? "Период статистики" : "Stats period"}
            >
              {(["7d", "30d", "90d"] as const).map((key) => (
                <Button
                  size="sm"
                  variant={period() === key ? "primary" : "outline"}
                  onClick={() => setPeriod(key)}
                >
                  {key.toUpperCase()}
                </Button>
              ))}
            </ButtonGroup>
          </div>

          {/* Two metrics of Stat */}
          <div class="grid grid-cols-1 gap-3 rounded-md border border-border bg-surface p-3.5 sm:grid-cols-2">
            <Stat
              label={isRu() ? "Запросов к API" : "API Requests"}
              value={
                isRu()
                  ? currentData().requests
                  : currentData().requests.toLocaleString("en-US")
              }
              delta={currentData().requestsDelta}
              deltaLabel={isRu() ? "к прошлому периоду" : "vs prev window"}
            />
            <Stat
              label={isRu() ? "Медианное время ответа" : "Median Latency"}
              value={latencyValue()}
              delta={cacheEnabled() ? currentData().latencyDelta : 6.4}
              tone={cacheEnabled() ? "success" : "danger"}
              deltaLabel={
                cacheEnabled()
                  ? isRu()
                    ? "кэш активен"
                    : "cache hit"
                  : isRu()
                    ? "без кэша"
                    : "no cache"
              }
            />
          </div>

          {/* Chart Chart */}
          <div class="min-w-0 rounded-md border border-border bg-card p-3">
            <Chart
              data={currentData().points[props.locale]}
              type="area"
              height={136}
              label={isRu() ? "Динамика запросов" : "Request throughput"}
            />
          </div>

          {/* Management and action */}
          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
            <Switch checked={cacheEnabled()} onChange={setCacheEnabled}>
              <SwitchControl />
              <SwitchLabel>
                {isRu() ? "Кэширование на узлах" : "Edge response cache"}
              </SwitchLabel>
            </Switch>

            <div class="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => setDeployedCount((count) => count + 1)}
              >
                {isRu() ? "Собрать релиз" : "Trigger build"}
              </Button>
            </div>
          </div>

          {/* References to components involved */}
          <div class="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
            <span class="label-mono mr-1">
              {isRu() ? "Компоненты:" : "Components:"}
            </span>
            <For
              each={[
                { id: "stat", label: "Stat" },
                { id: "chart", label: "Chart" },
                { id: "button-group", label: "ButtonGroup" },
                { id: "switch", label: "Switch" },
                { id: "badge", label: "Badge" },
              ]}
            >
              {(item) => (
                <a
                  href={linkTo(item.id)}
                  class="rounded-xs transition-opacity duration-fast hover:opacity-80"
                >
                  <Tag variant="ghost">{item.label}</Tag>
                </a>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={tab() === "install"}>
        <CodeBlock code={props.quickStartCode} filename="terminal" />
      </Show>

      <Show when={tab() === "code"}>
        <CodeBlock code={HERO_TSX_SNIPPET} filename="service-card.tsx" />
      </Show>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   INTERACTIVE VITRINITY SECTION (4 PANTS)
   ──────────────────────────────────────────────────────────────────────────── */

export type HomeShowcaseGridProps = {
  locale: Locale;
  base?: string;
};

export function HomeShowcaseGrid(props: HomeShowcaseGridProps): JSX.Element {
  const isRu = () => props.locale === "ru";
  const linkTo = (id: string) =>
    localizedHref(`components/${id}`, props.locale, props.base);

  // 1. Status of AI & Reconciliation module
  const [promptText, setPromptText] = createSignal("");
  const [aiBusy, setAiBusy] = createSignal(false);
  const [replies, setReplies] = createSignal<string[]>([]);

  const handleSendPrompt = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setPromptText("");
    setAiBusy(true);
    setTimeout(() => {
      setReplies((prev) => [...prev, trimmed]);
      setAiBusy(false);
    }, 600);
  };

  // 2. Status of the Form and Counter module
  const [env, setEnv] = createSignal<"prod" | "stage" | "dev">("prod");
  const [endpoint, setEndpoint] = createSignal("https://api.stele-ui.dev/v1");
  const [rateLimit, setRateLimit] = createSignal([1200]);
  const [strictTokens, setStrictTokens] = createSignal(true);
  const [autoRollback, setAutoRollback] = createSignal(true);
  const [savedNotice, setSavedNotice] = createSignal(false);

  const saveConfig = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  // 3. Status of the data and telemetry module
  const [metricView, setMetricView] = createSignal<"throughput" | "errors">(
    "throughput",
  );

  const throughputSeries = (): ChartPoint[] =>
    isRu()
      ? [
          { label: "08:00", value: 420 },
          { label: "10:00", value: 680 },
          { label: "12:00", value: 910 },
          { label: "14:00", value: 840 },
          { label: "16:00", value: 1120 },
          { label: "18:00", value: 960 },
        ]
      : [
          { label: "08:00", value: 420 },
          { label: "10:00", value: 680 },
          { label: "12:00", value: 910 },
          { label: "14:00", value: 840 },
          { label: "16:00", value: 1120 },
          { label: "18:00", value: 960 },
        ];

  const errorSeries = (): ChartPoint[] => [
    { label: "08:00", value: 2 },
    { label: "10:00", value: 4 },
    { label: "12:00", value: 1 },
    { label: "14:00", value: 3 },
    { label: "16:00", value: 1 },
    { label: "18:00", value: 0 },
  ];

  return (
    <div class="grid min-w-0 gap-5 lg:grid-cols-2">
      {/* ── PART 1: Dialogue with the model and the way the reasoning is going ────────────────── */}
      <article class="flex min-w-0 flex-col justify-between rounded-md border border-border bg-card">
        <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
          <div class="flex items-center gap-2">
            <span class="label-mono">
              {isRu() ? "01 · Диалог с моделью" : "01 · AI & Conversation"}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-1">
            <For
              each={[
                { id: "message", label: "Message" },
                { id: "trace", label: "Trace" },
                { id: "prompt-input", label: "PromptInput" },
              ]}
            >
              {(item) => (
                <a
                  href={linkTo(item.id)}
                  class="transition-opacity duration-fast hover:opacity-80"
                >
                  <Tag>{item.label}</Tag>
                </a>
              )}
            </For>
          </div>
        </header>

        <div class="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">
          <Message role="user">
            <MessageAvatar>{isRu() ? "ВЫ" : "YO"}</MessageAvatar>
            <MessageContent>
              <MessageHeader>
                <MessageAuthor>{isRu() ? "Инженер" : "Engineer"}</MessageAuthor>
                <MessageTime datetime="2026-11-30T14:20:00Z">14:20</MessageTime>
              </MessageHeader>
              <Bubble>
                <BubbleContent>
                  {isRu()
                    ? "Проверь, что пакет собирается, а текст читается на фоне в обеих темах."
                    : "Verify the package build and contrast across all theme token pairs."}
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>

          <Message role="assistant">
            <MessageAvatar>ST</MessageAvatar>
            <MessageContent>
              <MessageHeader>
                <MessageAuthor>Stele Agent</MessageAuthor>
                <MessageTime datetime="2026-11-30T14:20:05Z">14:20</MessageTime>
              </MessageHeader>

              <Trace
                defaultOpen
                busy={aiBusy()}
                duration={4200}
                summary={
                  isRu()
                    ? "Выполнено 3 проверки · 4,2 с"
                    : "Completed 3 checks · 4.2s"
                }
              >
                <TraceStep
                  title={
                    isRu()
                      ? "Проверка экспортов компонентов"
                      : "Checking exports and component registry (1.1s)"
                  }
                  status="done"
                  duration={isRu() ? 1100 : undefined}
                />
                <TraceStep
                  title={
                    isRu()
                      ? "Аудит контраста светлой и тёмной тем (WCAG AA)"
                      : "Auditing light & dark theme contrast · WCAG AA (1.8s)"
                  }
                  status="done"
                  duration={isRu() ? 1800 : undefined}
                  details={
                    <p class="mono">
                      {isRu()
                        ? "94 пары проверено · минимум 4.9:1 (порог 4.5:1)"
                        : "94 pairs verified · min 4.9:1 (threshold 4.5:1)"}
                    </p>
                  }
                />
                <TraceStep
                  title={
                    isRu()
                      ? "Сборка пакета и файлов с типами"
                      : "Building public TypeScript declarations and bundle (1.3s)"
                  }
                  status={aiBusy() ? "running" : "done"}
                  duration={isRu() ? 1300 : undefined}
                />
              </Trace>

              <Bubble>
                <BubbleContent>
                  <p>
                    {isRu()
                      ? "Пакет собрался, а контраст в обеих темах прошёл проверку. Цвета компонентов заданы через CSS-переменные темы."
                      : "Package contract and palette passed with zero warnings. Every component consumes CSS custom properties from theme.css."}
                  </p>
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>

          <For each={replies()}>
            {(reply) => (
              <Message role="user">
                <MessageAvatar>{isRu() ? "ВЫ" : "YO"}</MessageAvatar>
                <MessageContent>
                  <Bubble>
                    <BubbleContent>{reply}</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            )}
          </For>

          <div class="mt-auto pt-2">
            <PromptInput
              value={promptText()}
              onValueChange={setPromptText}
              busy={aiBusy()}
              maxRows={3}
              hint={false}
              placeholder={
                isRu()
                  ? "Напишите запрос для проверки компонента…"
                  : "Type a follow-up prompt to test PromptInput…"
              }
              submitLabel={isRu() ? "Отправить" : "Send"}
              onSubmit={handleSendPrompt}
              onStop={() => setAiBusy(false)}
            />
          </div>
        </div>
      </article>

      {/* ── PART 2: Form, counterbars and configuration ────────────────────── */}
      <article class="flex min-w-0 flex-col justify-between rounded-md border border-border bg-card">
        <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
          <span class="label-mono">
            {isRu() ? "02 · Формы и поля ввода" : "02 · Forms & Controls"}
          </span>
          <div class="flex flex-wrap items-center gap-1">
            <For
              each={[
                { id: "field", label: "Field" },
                { id: "input", label: "Input" },
                { id: "slider", label: "Slider" },
                { id: "switch", label: "Switch" },
              ]}
            >
              {(item) => (
                <a
                  href={linkTo(item.id)}
                  class="transition-opacity duration-fast hover:opacity-80"
                >
                  <Tag>{item.label}</Tag>
                </a>
              )}
            </For>
          </div>
        </header>

        <div class="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold">
                {isRu() ? "Среда развёртывания" : "Deployment target"}
              </span>
              <Badge
                variant={
                  env() === "prod"
                    ? "success"
                    : env() === "stage"
                      ? "warning"
                      : "secondary"
                }
              >
                {env() === "prod"
                  ? "Production"
                  : env() === "stage"
                    ? "Staging"
                    : "Preview"}
              </Badge>
            </div>

            <ButtonGroup
              aria-label={isRu() ? "Выбор окружения" : "Select environment"}
            >
              <Button
                size="sm"
                variant={env() === "prod" ? "primary" : "outline"}
                onClick={() => setEnv("prod")}
              >
                Prod
              </Button>
              <Button
                size="sm"
                variant={env() === "stage" ? "primary" : "outline"}
                onClick={() => setEnv("stage")}
              >
                Stage
              </Button>
              <Button
                size="sm"
                variant={env() === "dev" ? "primary" : "outline"}
                onClick={() => setEnv("dev")}
              >
                Dev
              </Button>
            </ButtonGroup>
          </div>

          <Field>
            <FieldLabel>
              {isRu() ? "Базовый адрес шлюза" : "Gateway endpoint"}
            </FieldLabel>
            <Input
              value={endpoint()}
              onInput={(event) => setEndpoint(event.currentTarget.value)}
              placeholder="https://api.example.com"
            />
            <FieldDescription>
              {isRu()
                ? "Button, Input и Select одинакового размера выравниваются в одном ряду. Высота по умолчанию — 36 px."
                : "Controls of the same step (Button, Input, Select) share an exact 36px height."}
            </FieldDescription>
          </Field>

          <Slider
            value={rateLimit()}
            onChange={setRateLimit}
            minValue={100}
            maxValue={2000}
            step={50}
          >
            <div class="flex items-center justify-between gap-2">
              <SliderLabel>
                {isRu() ? "Лимит запросов в секунду" : "Rate limit (req/s)"}
              </SliderLabel>
              <SliderValueLabel />
            </div>
            <SliderTrack>
              <SliderFill />
              <SliderThumb index={0} />
            </SliderTrack>
          </Slider>

          <div class="grid gap-3 rounded-md border border-border bg-surface p-3.5">
            <Switch checked={strictTokens()} onChange={setStrictTokens}>
              <SwitchControl />
              <div class="grid gap-0.5">
                <SwitchLabel>
                  {isRu()
                    ? "Строгая проверка дизайн-токенов"
                    : "Strict design token guard"}
                </SwitchLabel>
                <SwitchDescription>
                  {isRu()
                    ? "Блокировать сборку при появлении произвольных цветов."
                    : "Fail CI builds when hardcoded colors appear outside theme.css."}
                </SwitchDescription>
              </div>
            </Switch>

            <Switch checked={autoRollback()} onChange={setAutoRollback}>
              <SwitchControl />
              <div class="grid gap-0.5">
                <SwitchLabel>
                  {isRu()
                    ? "Автоматический откат при росте ошибок"
                    : "Automatic health rollback"}
                </SwitchLabel>
                <SwitchDescription>
                  {isRu()
                    ? "Вернуть предыдущую сборку, если ошибок больше допустимого."
                    : "Restore the previous build if the error budget is exceeded."}
                </SwitchDescription>
              </div>
            </Switch>
          </div>

          <div class="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
            <span class="mono text-sm text-muted-foreground">
              {savedNotice()
                ? isRu()
                  ? "✓ Настройки сохранены"
                  : "✓ Configuration saved"
                : `${env().toUpperCase()} · ${rateLimit()[0]} req/s`}
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEnv("prod");
                  setRateLimit([1200]);
                  setStrictTokens(true);
                  setAutoRollback(true);
                }}
              >
                {isRu() ? "Сбросить" : "Reset"}
              </Button>
              <Button size="sm" variant="primary" onClick={saveConfig}>
                {isRu() ? "Применить" : "Apply"}
              </Button>
            </div>
          </div>
        </div>
      </article>

      {/* ── PART 3: Data, graphs and load indicators ─────────────── */}
      <article class="flex min-w-0 flex-col justify-between rounded-md border border-border bg-card">
        <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
          <span class="label-mono">
            {isRu() ? "03 · Данные и аналитика" : "03 · Data & Telemetry"}
          </span>
          <div class="flex flex-wrap items-center gap-1">
            <For
              each={[
                { id: "stat", label: "Stat" },
                { id: "chart", label: "Chart" },
                { id: "meter", label: "Meter" },
                { id: "tabs", label: "Tabs" },
              ]}
            >
              {(item) => (
                <a
                  href={linkTo(item.id)}
                  class="transition-opacity duration-fast hover:opacity-80"
                >
                  <Tag>{item.label}</Tag>
                </a>
              )}
            </For>
          </div>
        </header>

        <div class="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">
          <Tabs
            value={metricView()}
            onChange={(value) =>
              setMetricView(value as "throughput" | "errors")
            }
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <TabsList variant="pill">
                <TabsTrigger value="throughput">
                  {isRu() ? "Запросы" : "Requests"}
                </TabsTrigger>
                <TabsTrigger value="errors">
                  {isRu() ? "Ошибки" : "Errors"}
                </TabsTrigger>
              </TabsList>
              <Badge variant="outline">
                {isRu() ? "Реальное время" : "Real-time"}
              </Badge>
            </div>

            <TabsContent value="throughput" class="mt-3">
              <div class="rounded-md border border-border bg-surface p-3">
                <Chart
                  data={throughputSeries()}
                  type="bar"
                  height={148}
                  label={isRu() ? "Запросы по часам" : "Requests per hour"}
                />
              </div>
            </TabsContent>

            <TabsContent value="errors" class="mt-3">
              <div class="rounded-md border border-border bg-surface p-3">
                <Chart
                  data={errorSeries()}
                  type="line"
                  tone="muted"
                  height={148}
                  label={isRu() ? "Ошибки по часам" : "Errors per hour"}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div class="grid gap-4 rounded-md border border-border bg-surface p-3.5 sm:grid-cols-2">
            <Meter
              label={isRu() ? "Пул соединений" : "Connection pool"}
              unit="%"
              value={54}
              low={20}
              high={80}
              optimum={40}
              statusLabels={
                isRu()
                  ? undefined
                  : {
                      optimum: "optimal",
                      suboptimal: "elevated",
                      poor: "critical",
                    }
              }
            />
            <Meter
              label={isRu() ? "Загрузка кэша" : "Cache occupancy"}
              unit="%"
              value={82}
              low={30}
              high={75}
              optimum={50}
              statusLabels={
                isRu()
                  ? undefined
                  : {
                      optimum: "optimal",
                      suboptimal: "elevated",
                      poor: "critical",
                    }
              }
            />
          </div>
        </div>
      </article>

      {/* ── SECTION 4: Timeline, status and keyboard navigation ────────── */}
      <article class="flex min-w-0 flex-col justify-between rounded-md border border-border bg-card">
        <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
          <span class="label-mono">
            {isRu() ? "04 · Статусы и навигация" : "04 · Status & Navigation"}
          </span>
          <div class="flex flex-wrap items-center gap-1">
            <For
              each={[
                { id: "timeline", label: "Timeline" },
                { id: "callout", label: "Callout" },
                { id: "kbd", label: "Kbd" },
                { id: "status-dot", label: "StatusDot" },
              ]}
            >
              {(item) => (
                <a
                  href={linkTo(item.id)}
                  class="transition-opacity duration-fast hover:opacity-80"
                >
                  <Tag>{item.label}</Tag>
                </a>
              )}
            </For>
          </div>
        </header>

        <div class="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">
          <Timeline aria-label={isRu() ? "Цикл выпуска" : "Release pipeline"}>
            <TimelineItem
              date={
                isRu() ? "Шаг 1 · Схема и токены" : "Step 1 · Schema & tokens"
              }
              datetime="2026-11-01"
              title={
                isRu()
                  ? "Настройки темы в theme.css"
                  : "Single theme.css source of truth"
              }
              tone="success"
            >
              {isRu()
                ? "В обеих темах компоненты используют одни классы Tailwind. Значения цветов меняются через CSS-переменные."
                : "Light and dark palettes synchronized via CSS custom properties and @theme inline."}
            </TimelineItem>
            <TimelineItem
              date={isRu() ? "Шаг 2 · Доступность" : "Step 2 · Accessibility"}
              datetime="2026-11-15"
              title={
                isRu()
                  ? "Управление с клавиатуры"
                  : "@kobalte/core & keyboard"
              }
              tone="success"
            >
              {isRu()
                ? "В диалоге фокус остаётся внутри окна, а по пунктам меню можно перемещаться стрелками."
                : "Focus trapping in overlays, WAI-ARIA roles, and full arrow-key navigation."}
            </TimelineItem>
          </Timeline>

          <Callout variant="success">
            <CalloutTitle>
              {isRu()
                ? "Подписывайте статусы"
                : "Color is never the sole carrier of meaning"}
            </CalloutTitle>
            <CalloutDescription>
              {isRu()
                ? "Например, добавьте «Сохранено» к зелёной метке, чтобы результат был понятен и без цвета."
                : "Every status is paired with an explicit label, distinct icon shape, and ARIA state."}
            </CalloutDescription>
          </Callout>

          <div class="mt-auto flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface px-3.5 py-2.5">
            <span class="text-sm text-muted-foreground">
              {isRu()
                ? "Клавиши для поиска и навигации"
                : "Built-in keyboard navigation"}
            </span>
            <div class="flex flex-wrap items-center gap-1.5">
              <Kbd>⌘K</Kbd>
              <Kbd>Tab</Kbd>
              <Kbd>↑↓</Kbd>
              <Kbd>Enter</Kbd>
              <Kbd>Esc</Kbd>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
