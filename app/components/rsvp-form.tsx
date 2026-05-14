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
  const [pendingLabel, setPendingLabel] = useState("Sending...");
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
    setPendingLabel("Sending...");
    setPendingHint("Please wait while we save your RSVP.");

    if (pendingHintTimeoutRef.current) {
      clearTimeout(pendingHintTimeoutRef.current);
    }

    pendingHintTimeoutRef.current = setTimeout(() => {
      setPendingLabel("Almost done...");
      setPendingHint("Please stay with us for a moment.");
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
      setMessage(data.message ?? "Your RSVP has been recorded.");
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
          : "Could not send RSVP. Please try again.",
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
                  {message ||
                    "Thank you. Your RSVP has been added to the guest list."}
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
          <p className="tracking-[0.35em] text-[0.72rem] uppercase text-stone-500">
            R.S.V.P.
          </p>
          <h2 className="font-display text-3xl text-stone-900">
            Confirm your attendance
          </h2>
          <p className="mx-auto max-w-sm text-sm leading-6 text-stone-600">
            Please confirm by 15 May. We will save your details into the guest
            list.
          </p>
        </div>

        <label className="flex flex-col gap-2 text-sm text-stone-700">
          <span>Full name</span>
          <input
            required
            name="name"
            type="text"
            placeholder="Your name"
            className="invitation-input"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-stone-700">
          <span>Phone number</span>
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
                : "Confirm attendance"}
            </span>
          </button>
        </div>

        <p
          className={`min-h-5 text-center text-xs tracking-[0.08em] text-stone-500 transition-opacity ${
            submissionState === "submitting" ? "opacity-100" : "opacity-0"
          }`}
        >
          {submissionState === "submitting" ? pendingHint : " "}
        </p>

        <p
          className={`min-h-5 text-center text-sm text-rose-600 transition-opacity ${
            submissionState === "error" ? "opacity-100" : "opacity-0"
          }`}
        >
          {submissionState === "error" ? message : " "}
        </p>
      </form>
    </>
  );
}
