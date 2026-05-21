"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type SubmissionState = "idle" | "submitting" | "success" | "error";

const PHONE_DIGIT_LIMIT = 11;

function formatPhone(rawValue: string) {
  const digits = rawValue.replace(/\D/g, "").slice(0, PHONE_DIGIT_LIMIT);

  if (!digits) {
    return "";
  }

  const normalized = digits.startsWith("7") ? digits : `7${digits}`.slice(0, 11);
  const country = normalized.slice(0, 1);
  const area = normalized.slice(1, 4);
  const first = normalized.slice(4, 7);
  const second = normalized.slice(7, 9);
  const third = normalized.slice(9, 11);

  let formatted = `+${country}`;

  if (area) {
    formatted += ` (${area}`;
  }

  if (area.length === 3) {
    formatted += ")";
  }

  if (first) {
    formatted += ` ${first}`;
  }

  if (second) {
    formatted += `-${second}`;
  }

  if (third) {
    formatted += `-${third}`;
  }

  return formatted;
}

export function RsvpForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const isSubmittingRef = useRef(false);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingHintTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [submissionState, setSubmissionState] =
    useState<SubmissionState>("idle");
  const [message, setMessage] = useState("");
  const [phoneValue, setPhoneValue] = useState("+7");
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [pendingLabel, setPendingLabel] = useState("Отправляем...");
  const [pendingHint, setPendingHint] = useState("");

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }

      if (pendingHintTimeoutRef.current) {
        clearTimeout(pendingHintTimeoutRef.current);
      }
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;
    setSubmissionState("submitting");
    setMessage("");
    setShowSuccessToast(false);
    setPendingLabel("Отправляем...");
    setPendingHint("Пожалуйста, подождите...");

    if (pendingHintTimeoutRef.current) {
      clearTimeout(pendingHintTimeoutRef.current);
    }

    pendingHintTimeoutRef.current = setTimeout(() => {
      setPendingLabel("Почти готово...");
      setPendingHint("Ещё один момент...");
    }, 1600);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
        }),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "Could not send RSVP.");
      }

      setSubmissionState("success");
      setMessage(data.message ?? "Ваша заявка успешно отправлена.");
      setShowSuccessToast(true);
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
      toastTimeoutRef.current = setTimeout(() => {
        setShowSuccessToast(false);
      }, 3200);
      formRef.current?.reset();
      setPhoneValue("+7");
    } catch (error) {
      setSubmissionState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Не удалось отправить заявку. Попробуйте ещё раз.",
      );
    } finally {
      if (pendingHintTimeoutRef.current) {
        clearTimeout(pendingHintTimeoutRef.current);
      }
      setPendingHint("");
      isSubmittingRef.current = false;
    }
  }

  return (
    <>
      {showSuccessToast && typeof document !== "undefined"
        ? createPortal(
            <div className="invitation-toast-layer" aria-live="polite">
              <div className="invitation-toast invitation-toast--success" role="status">
                <span className="invitation-toast__mark">✓</span>
                <span>
                  {message || "Ваша заявка успешно отправлена."}
                </span>
              </div>
            </div>,
            document.body,
          )
        : null}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="invitation-panel invitation-panel--soft relative flex flex-col gap-4"
      >
        <div className="space-y-1 text-center">
          <p className="invitation-overline text-[0.74rem]">
            R.S.V.P.
          </p>
          <p className="mx-auto max-w-sm text-[1.25rem] leading-7 text-[rgba(30,27,24,0.72)]">
            Пожалуйста, оставьте свои данные, чтобы мы внесли вас в список
            гостей.
          </p>
        </div>

        <label className="flex flex-col gap-2 text-[1.08rem] text-[rgba(30,27,24,0.82)]">
          <span className="tracking-[0.03em]">ФИО</span>
          <input
            required
            name="name"
            type="text"
            placeholder="Ваше имя"
            className="invitation-input"
          />
        </label>

        <label className="flex flex-col gap-2 text-[1.08rem] text-[rgba(30,27,24,0.82)]">
          <span className="tracking-[0.03em]">Номер телефона</span>
          <input
            required
            name="phone"
            type="tel"
            placeholder="+7 (___) ___-__-__"
            inputMode="numeric"
            autoComplete="tel"
            value={phoneValue}
            onChange={(event) => {
              setPhoneValue(formatPhone(event.target.value));
            }}
            maxLength={18}
            className="invitation-input"
          />
        </label>

        <div className="mt-3 flex justify-center">
          <button
            type="submit"
            disabled={submissionState === "submitting"}
            aria-disabled={submissionState === "submitting"}
            className={`invitation-button invitation-button--compact ${
              submissionState === "submitting"
                ? "invitation-button--pending"
                : ""
            }`}
          >
            <span>
              {submissionState === "submitting"
                ? pendingLabel
                : "Подтвердить"}
            </span>
          </button>
        </div>

        <p
          className={`min-h-5 text-center text-[0.82rem] tracking-[0.08em] text-[rgba(30,27,24,0.55)] transition-opacity ${
            submissionState === "submitting" ? "opacity-100" : "opacity-0"
          }`}
        >
          {submissionState === "submitting" ? pendingHint : " "}
        </p>

        <p
          className={`min-h-5 text-center text-[0.95rem] text-[#9a4b42] transition-opacity ${
            submissionState === "error" ? "opacity-100" : "opacity-0"
          }`}
        >
          {submissionState === "error" ? message : " "}
        </p>
      </form>
    </>
  );
}
