import { RsvpForm } from "./components/rsvp-form";

const eventDetails = [
  "18 ИЮЛЯ | 17:00",
  "Ritz Carlton Ballroom",
];

export default function Home() {
  return (
    <main className="invitation-page relative min-h-screen overflow-hidden px-4 py-6 text-[var(--foreground)] sm:px-6">
      <div className="invitation-halo" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-md flex-col justify-center gap-6">
        <section className="invitation-panel invitation-card animate-rise text-center">
          <div className="hero-string" aria-hidden="true" />

          <p className="mx-auto max-w-full text-balance font-display text-[1.56rem] leading-[1.08] text-[var(--foreground)] sm:text-[1.92rem]">
            Музыкальный вечер в кругу друзей и близких
          </p>

          <div className="mt-12 mb-10 space-y-4">
            <p className="invitation-overline text-[1.22rem] text-[var(--color-gold-deep)] sm:text-[1.38rem]">
              АЛМАЗ ИРИШЕВ 5.0
            </p>
            <div className="divider-mark">
              <span className="text-xs text-[var(--color-gold-deep)]">◆</span>
            </div>
          </div>

          <div className="space-y-5">
            {eventDetails.map((detail, index) => (
              <p
                key={detail}
                className={
                  index === 0
                    ? "font-display text-[2.15rem] leading-none tracking-[0.06em] text-[var(--foreground)]"
                    : "font-body text-[2rem] leading-tight text-[var(--foreground)]"
                }
              >
                {detail}
              </p>
            ))}
          </div>

          <div className="my-10">
            <div className="divider-mark">
              <span className="text-xs text-[var(--color-gold-deep)]">◆</span>
            </div>
          </div>

          <div className="space-y-3 text-[var(--foreground)]">
            <p className="invitation-overline">
              R.S.V.P.
            </p>
            <p className="font-body text-[1.45rem] leading-tight">
              Просим подтвердить присутствие
              <br />
              до 8 июня
            </p>
            <a
              href="tel:+77781344292"
              className="inline-block text-[1.75rem] transition hover:text-[var(--color-gold-deep)]"
            >
              +7 (778) 134-42-92
            </a>
          </div>

          <div className="my-10">
            <div className="divider-mark">
              <span className="text-xs text-[var(--color-gold-deep)]">◆</span>
            </div>
          </div>

          <p className="font-body text-[1.9rem] text-[var(--foreground)]">
            Дресс-код: Cocktail
          </p>
        </section>

        <section className="animate-float">
          <RsvpForm />
        </section>
      </div>
    </main>
  );
}
