const NOTES = ["which project?", "good, names the method", "easier how?"];

export default function Hero() {
  return (
    <section className="flex flex-wrap items-start gap-14 border-b border-rule py-14 sm:py-[72px]">
      <div className="min-w-0 flex-[1_1_380px] pt-3">
        <h1 className="mb-6 max-w-[12ch] font-serif text-[40px] leading-[1.08] font-semibold tracking-tight sm:text-[54px]">
          Practise the interview before it happens.
        </h1>
        <p className="mb-9 max-w-[42ch] text-lg leading-relaxed text-body">
          Paste a job ad. MockMate asks the questions that role would ask, then marks up your
          answer the way an interviewer would.
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="#setup"
            className="rounded-[3px] bg-ink px-6 py-3.5 font-semibold text-white hover:bg-[#2a3d63]"
          >
            Start practising
          </a>
          <span className="text-[15px] text-graphite">
            Free, and your answers stay in your browser.
          </span>
        </div>
      </div>

      <figure
        aria-label="Example of an answer marked up by MockMate"
        className="m-0 min-w-0 flex-[1.4_1_520px] border border-rule py-7"
      >
        <p className="mx-6 mb-5 text-sm text-graphite sm:mx-8">Question 2 of 5, behavioural</p>
        <p className="mx-6 mb-6 font-serif text-[22px] leading-snug font-semibold sm:mx-8">
          Tell me about a time you disagreed with feedback on your work.
        </p>

        <div className="flex flex-wrap border-t border-rule">
          <p className="ruled m-0 min-w-0 flex-[1_1_260px] border-r border-margin px-6 pb-9 font-serif text-lg sm:pl-8">
            In my last <span className="pen-underline">project</span> my lead said my CSS was
            messy. I disagreed at first, but I refactored it using BEM and it got{" "}
            <span className="pen-underline">easier to maintain</span>.
          </p>
          <div className="flex-[0_0_210px] px-5 font-hand text-[23px] leading-9 whitespace-nowrap text-pen">
            {NOTES.map((note) => (
              <p key={note} className="m-0">
                {note}
              </p>
            ))}
          </div>
        </div>

        <div className="mx-6 mt-7 flex items-center gap-5 sm:mx-8">
          <div
            aria-label="Score 6 out of 10"
            className="flex size-[76px] shrink-0 -rotate-6 items-center justify-center rounded-[50%_46%_52%_48%] border-[2.5px] border-pen font-hand text-[44px] font-bold text-pen"
          >
            6
          </div>
          <p className="m-0 max-w-[40ch] text-[15px] leading-normal text-body">
            A clear action, but no result. An answer without an outcome can&apos;t score above 6.
          </p>
        </div>
      </figure>
    </section>
  );
}