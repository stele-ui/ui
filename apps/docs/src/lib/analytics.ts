const posthogHost = "https://analytics.rosherh.ru";
const projectToken = "phc_wCExsq24wc9RBufGN5TTcddu7sLKYhJVtcbgYc8z23pH";
const options = {
  api_host: posthogHost,
  defaults: "2026-05-30",
  capture_pageview: true,
  autocapture: false,
  disable_session_recording: true,
  person_profiles: "never",
} as const;

interface PostHogClient {
  init(token: string, config: typeof options): void;
  capture(event: "pagination_change", properties: { page: number }): void;
}

let client: Promise<PostHogClient | undefined> | undefined;

export function initAnalytics() {
  if (!import.meta.env.PROD || typeof window === "undefined") return;

  client ??= new Promise<PostHogClient | undefined>((resolve) => {
    const script = document.createElement("script");
    script.src = `${posthogHost}/static/array.js`;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.addEventListener("load", () => {
      const posthog = (window as Window & { posthog?: PostHogClient }).posthog;
      posthog?.init(projectToken, options);
      resolve(posthog);
    }, { once: true });
    script.addEventListener("error", () => resolve(undefined), { once: true });
    document.head.append(script);
  });

  return client;
}

export async function trackPaginationChange(page: number) {
  const posthog = await initAnalytics();
  posthog?.capture("pagination_change", { page });
}
