import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Weather } from "../engine/engine";
import type { Language, TranslationKey } from "./i18n";
import { translate } from "./i18n";
import { Icon, type IconName, WeatherIcon } from "./icons";

export function Button({ variant = "secondary", icon, className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "quiet" | "danger"; icon?: IconName }) {
  return <button className={`btn btn-${variant} ${className}`.trim()} {...props}>{icon && <Icon name={icon} size={17} />}{children}</button>;
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return <a className={`brand ${compact ? "brand-compact" : ""}`} href="#/" aria-label="Clearweek — Home">
    <img src="/logo.svg" alt="Clearweek" width={154} height={37} />
  </a>;
}

export function WeatherBadge({ weather, language, small = false }: { weather: Weather; language: Language; small?: boolean }) {
  const label = translate(language, `weather.${weather}` as TranslationKey);
  return <span className={`weather-badge is-${weather} ${small ? "weather-small" : ""}`}>
    <WeatherIcon weather={weather} label={translate(language, "a11y.weatherIcon", { weather: label })} />
    <span>{label}</span>
  </span>;
}

export function Modal({ open, titleId, title, onClose, children, className = "" }: { open: boolean; titleId: string; title: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      const target = returnFocusRef.current;
      window.requestAnimationFrame(() => { if (target?.isConnected) target.focus(); });
    }
  }, [open]);
  return <dialog ref={ref} className={`modal ${className}`} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} onKeyDown={(event) => {
    if (event.key !== "Tab") return;
    const dialog = ref.current;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) { event.preventDefault(); dialog.focus(); return; }
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-head">
      <h2 id={titleId}>{title}</h2>
      <button className="icon-button" type="button" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
    </div>
    <div className="modal-body">{children}</div>
  </dialog>;
}

export function Toast({ message, actionLabel, onAction, onDismiss }: { message: string; actionLabel?: string; onAction?: () => void; onDismiss: () => void }) {
  return <div className="toast" role="status" aria-live="polite">
    <span>{message}</span>
    {actionLabel && onAction && <button className="toast-action" type="button" onClick={onAction}>{actionLabel}</button>}
    <button className="toast-close" type="button" aria-label="Close" onClick={onDismiss}><Icon name="close" size={16} /></button>
  </div>;
}

export function Field({ label, htmlFor, children, hint }: { label: string; htmlFor: string; children: ReactNode; hint?: string }) {
  return <div className="field"><label htmlFor={htmlFor}>{label}</label>{children}{hint && <small>{hint}</small>}</div>;
}
