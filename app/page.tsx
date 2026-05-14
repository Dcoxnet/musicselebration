import { RsvpForm } from "./components/rsvp-form";

const eventDetails = [
  "18 JULY | 5:00 pm",
  "Koktobe Hall",
  "Kok-Tobe, Omarova St 35A",
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--color-paper)] px-4 py-6 text-stone-900 sm:px-6">
      

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-md flex-col justify-center gap-6">
        <section className="invitation-panel animate-rise text-center">
          <p className="text-balance font-display text-[2.15rem] leading-tight text-stone-900">
            An evening of music and celebration by
          </p>

          <div className="my-8 space-y-4">
            <p className="tracking-[0.42em] text-sm font-semibold uppercase text-[var(--color-gold-deep)]">
              ALMAZ IRISHEV 5.0
            </p>
            <div className="divider-mark">
              <span className="text-xs text-[var(--color-gold-deep)]">◆</span>
            </div>
          </div>

          <div className="space-y-4">
            {eventDetails.map((detail) => (
              <p
                key={detail}
                className="font-display text-2xl leading-tight text-stone-800"
              >
                {detail}
              </p>
            ))}
          </div>

          <div className="my-8">
            <div className="divider-mark">
              <span className="text-xs text-[var(--color-gold-deep)]">◆</span>
            </div>
          </div>

          <div className="space-y-2 text-stone-700">
            <p className="tracking-[0.35em] text-[0.72rem] font-semibold uppercase text-[var(--color-gold-deep)]">
              R.S.V.P.
            </p>
            <p className="font-display text-xl">Please confirm by 15 May</p>
            <a
              href="tel:+77781344292"
              className="inline-block text-lg transition hover:text-[var(--color-gold-deep)]"
            >
              +7 (778) 134-42-92
            </a>
          </div>

          <div className="my-8">
            <div className="divider-mark">
              <span className="text-xs text-[var(--color-gold-deep)]">◆</span>
            </div>
          </div>

          <p className="font-display text-2xl text-stone-800">
            Dress code: Cocktail
          </p>
        </section>

        <section className="animate-float">
          <RsvpForm />
        </section>
      </div>
    </main>
  );
}
