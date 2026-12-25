import { notesAtStage } from "~/data/fragrances";
import { NOTES, type NoteId } from "~/data/notes";
import type { Fragrance, NoteStage } from "~/data/types";

/**
 * "Inside the fragrance" — the note pyramid, all three stages side by side.
 *
 * The notes come from the Master Brand Document. The lines describing each
 * stage describe how a fragrance behaves over time, which is true of any
 * composition; nothing here claims a wear time, a concentration or a
 * performance figure the brand has not published.
 */

const STAGES: { id: NoteStage; label: string; when: string; description: string }[] = [
  {
    id: "top",
    label: "Opening",
    when: "First minutes",
    description:
      "What you notice before you have decided anything. The opening is the brightest part of a fragrance and the shortest-lived.",
  },
  {
    id: "heart",
    label: "Heart",
    when: "Once it settles",
    description:
      "The opening fades and the fragrance shows its shape. This is the part most people mean when they describe how something smells.",
  },
  {
    id: "base",
    label: "Base",
    when: "What stays",
    description:
      "The last to appear and the last to go. Base notes are what linger on skin, and what anyone close to you remembers.",
  },
];

export function ScentJourney({ fragrance }: { fragrance: Fragrance }) {
  return (
    <section className="bg-linen band-tight" aria-labelledby="journey-heading">
      <div className="shell">
        <p className="type-eyebrow text-gold-ink">The composition</p>
        <h2 id="journey-heading" className="type-title text-ink mt-5">
          Inside the fragrance.
        </h2>

        {/* All three stages are shown at once: the pyramid is read as a whole,
            and a stage hidden behind a click reads as a stage with no notes. */}
        <ol className="bg-border border-border mt-12 grid gap-px border md:grid-cols-3">
          {STAGES.map((stage) => {
            const notes = notesAtStage(fragrance, stage.id);

            return (
              <li key={stage.id} className="bg-paper flex flex-col p-7 sm:p-9">
                <p className="type-eyebrow text-gold-ink">{stage.when}</p>
                <h3 className="type-title text-ink mt-3 text-[1.15rem]">{stage.label}</h3>

                <ul className="mt-7 flex flex-1 flex-col gap-5">
                  {notes.map((note) => (
                    <li key={note.id}>
                      <p className="text-ink text-[1.05rem]">{note.phrasing}</p>
                      <p className="text-ink-soft mt-1 text-[13px] leading-relaxed">
                        {NOTES[note.id as NoteId]?.description}
                      </p>
                    </li>
                  ))}
                </ul>

                <p className="border-border text-ink-faint mt-8 border-t pt-5 text-[13px] leading-relaxed">
                  {stage.description}
                </p>
              </li>
            );
          })}
        </ol>

        <p className="prose-editorial mt-12">{fragrance.composition}</p>
      </div>
    </section>
  );
}
