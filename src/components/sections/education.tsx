import type { Dictionary } from "@/i18n/types";

export function Education({ dict }: { dict: Dictionary["education"] }) {
  return (
    <section
      id="education"
      className="bg-pill-light grid gap-12 px-5 py-24 md:grid-cols-2 md:px-7"
    >
      <div>
        <h2 className="text-5xl font-medium tracking-tighter md:text-7xl">
          {dict.heading}
        </h2>
      </div>
      <div className="space-y-12">
        {dict.items.map((edu) => (
          <article
            key={edu.title}
            className="space-y-4 rounded-2xl bg-white p-6"
          >
            <div className="flex flex-wrap items-start gap-3">
              <h3 className="text-xl font-medium">{edu.title}</h3>
              <span className="bg-pill-light rounded-full px-4 py-1 text-xs">
                {edu.period}
              </span>
            </div>
            <p className="text-ink-soft mt-4 text-sm">{edu.institution}</p>
            <span className="bg-pill-light rounded-full px-4 py-1.5 text-sm">
              {edu.type === "degree"
                ? dict.degreeLabel
                : dict.certificationLabel}
            </span>
            {edu.activities && (
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed">
                {edu.activities.map((activity, i) => (
                  <li key={i}>{activity}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
