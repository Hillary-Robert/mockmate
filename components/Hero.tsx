const STEPS = [
  { icon: "📋", title: "Add the role", text: "Paste a job ad for tailored questions" },
  { icon: "🎙️", title: "Answer", text: "Type or speak like it's the real interview" },
  { icon: "📈", title: "Improve", text: "Get a score, STAR check and a stronger version" },
];

export default function Hero() {
  return (
    <section className="mb-10 text-center motion-safe:animate-fade-in">
      <span className="mb-4 inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
        Free AI interview practice
      </span>
      <h2 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
        Walk into your next interview <span className="text-brand">prepared</span>
      </h2>
      <p className="mx-auto mb-8 max-w-lg text-slate-600">
        MockMate asks realistic questions for the job you want, then gives honest
        feedback on every answer.
      </p>

      <div className="grid gap-3 text-left sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div key={step.title} className="rounded-xl border border-slate-200 p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xl">{step.icon}</span>
              <span className="text-xs font-semibold text-slate-400">STEP {i + 1}</span>
            </div>
            <p className="font-semibold">{step.title}</p>
            <p className="text-sm text-slate-500">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}