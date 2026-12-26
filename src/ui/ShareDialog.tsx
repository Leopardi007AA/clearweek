import { useId, useRef } from "react";
import { Button, Field, Modal } from "./components";
import type { Language } from "./i18n";

type ShareDialogProps = {
  open: boolean;
  onClose: () => void;
  language: Language;
  t: (key: string, vars?: Record<string, string | number>) => string;
  studentUrl: string;
  teacherUrl?: string;
  onToast: (message: string) => void;
};

export default function ShareDialog({
  open,
  onClose,
  language,
  t,
  studentUrl,
  teacherUrl,
  onToast,
}: ShareDialogProps) {
  const id = useId();
  const studentInput = useRef<HTMLInputElement>(null);
  const teacherInput = useRef<HTMLInputElement>(null);
  const titleId = `${id}-title`;

  async function copyLink(url: string, input: HTMLInputElement | null) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(url);
      onToast(t("share.copied"));
    } catch {
      // Leave the URL selected so the user can copy it with the keyboard/context menu.
      input?.focus();
      input?.select();
    }
  }

  return (
    <Modal open={open} titleId={titleId} title={t("share.title")} onClose={onClose} className="share-dialog">
      <div className="share-content" lang={language}>
        <p className="share-dialog-hint">{t("share.dialogHint")}</p>

        <div className="share-link-group">
          <Field label={t("share.student")} htmlFor={`${id}-student`}>
            <input
              ref={studentInput}
              id={`${id}-student`}
              className="share-link-input"
              type="text"
              value={studentUrl}
              readOnly
              spellCheck={false}
              autoComplete="off"
            />
          </Field>
          <Button
            type="button"
            className="share-copy-button"
            onClick={() => void copyLink(studentUrl, studentInput.current)}
          >
            {t("share.copyStudent")}
          </Button>
        </div>

        {teacherUrl && (
          <div className="share-link-group share-teacher-group">
            <Field label={t("share.teacher")} htmlFor={`${id}-teacher`}>
              <input
                ref={teacherInput}
                id={`${id}-teacher`}
                className="share-link-input"
                type="text"
                value={teacherUrl}
                readOnly
                spellCheck={false}
                autoComplete="off"
              />
            </Field>
            <Button
              type="button"
              className="share-copy-button"
              onClick={() => void copyLink(teacherUrl, teacherInput.current)}
            >
              {t("share.copyTeacher")}
            </Button>
          </div>
        )}

        {teacherUrl && <p className="share-warning" role="alert">{t("share.warn")}</p>}
        <p className="share-privacy-note">{t("privacy.note")}</p>
      </div>
    </Modal>
  );
}
