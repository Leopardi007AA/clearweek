import type { SVGProps } from "react";
import type { Weather } from "../engine/engine";

export function WeatherIcon({ weather, label, ...props }: { weather: Weather; label: string } & SVGProps<SVGSVGElement>) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label={label} {...props}>
      <title>{label}</title>
      {weather === "clear" && <>
        <circle cx="24" cy="23" r="8" fill="currentColor" />
        <path d="M24 4v5M24 37v6M5 23h6M37 23h6M10.6 9.6l3.5 3.5M34 33l3.5 3.5M37.4 9.6 34 13M14 33l-3.5 3.5" {...common} />
      </>}
      {weather === "cloudy" && <>
        <path d="M16 34h19a8 8 0 0 0 .4-16A12 12 0 0 0 12.7 19 7.5 7.5 0 0 0 16 34Z" fill="currentColor" opacity=".18" />
        <path d="M16 34h19a8 8 0 0 0 .4-16A12 12 0 0 0 12.7 19 7.5 7.5 0 0 0 16 34Z" {...common} />
        <path d="M18 19a12 12 0 0 1 9-8" {...common} />
      </>}
      {weather === "storm" && <>
        <path d="M13 28h23a7.3 7.3 0 0 0 .4-14.6A11.4 11.4 0 0 0 14 15.5 6.3 6.3 0 0 0 13 28Z" fill="currentColor" opacity=".18" />
        <path d="M13 28h23a7.3 7.3 0 0 0 .4-14.6A11.4 11.4 0 0 0 14 15.5 6.3 6.3 0 0 0 13 28Z" {...common} />
        <path d="m25 28-5 9h6l-2 7 8-11h-6l3-5" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </>}
    </svg>
  );
}

export type IconName = "plus" | "chevron-left" | "chevron-right" | "settings" | "share" | "calendar" | "copy" | "download" | "lock" | "check" | "close" | "arrow-right" | "sun" | "moon" | "clock" | "edit" | "trash" | "spark";

const pathByName: Record<IconName, React.ReactNode> = {
  plus: <path d="M12 5v14M5 12h14" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  settings: <><circle cx="12" cy="12" r="3.5" /><path d="M8.9 4.517 10.178 4.108 9.728 2.159 14.272 2.159 13.822 4.108 15.1 4.517 16.292 5.131 17.352 3.435 20.565 6.648 18.869 7.708 19.483 8.9 19.892 10.178 21.841 9.728 21.841 14.272 19.892 13.822 19.483 15.1 18.869 16.292 20.565 17.352 17.352 20.565 16.292 18.869 15.1 19.483 13.822 19.892 14.272 21.841 9.728 21.841 10.178 19.892 8.9 19.483 7.708 18.869 6.648 20.565 3.435 17.352 5.131 16.292 4.517 15.1 4.108 13.822 2.159 14.272 2.159 9.728 4.108 10.178 4.517 8.9 5.131 7.708 3.435 6.648 6.648 3.435 7.708 5.131 8.9 4.517Z" /></>,
  share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v4h14v-4" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  "arrow-right": <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20.5 14.2A8.3 8.3 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  edit: <><path d="m4 16.5-.8 4.3 4.3-.8L20 7.5a2.1 2.1 0 0 0-3-3L4 16.5Z" /><path d="m14.5 6.5 3 3" /></>,
  trash: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
  spark: <><path d="m12 3 1.5 6.5L20 11l-6.5 1.5L12 19l-1.5-6.5L4 11l6.5-1.5L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></>,
};

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{pathByName[name]}</svg>;
}
