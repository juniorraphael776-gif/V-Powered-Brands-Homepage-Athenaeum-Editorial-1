const editorialItems = [
  {
    number: "01",
    title: "The Power of\nVisibility",
  },
  {
    number: "02",
    title: "Curating the\nInternal\nLandscape",
  },
  {
    number: "03",
    title: "Architecture of\nthe Self",
  },
];

export const EditorialPathNarrativeSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-start px-8 py-32 self-stretch w-full bg-white">
      <div className="flex flex-col max-w-4xl items-start gap-12 w-full">
        {/* Title */}
        <div className="flex flex-col items-center self-stretch w-full">
          <h2 className="[font-family:'Newsreader',Helvetica] font-normal text-black text-6xl text-center tracking-[0] leading-[75px]">
            The Editorial
            <br />
            Path
          </h2>
        </div>

        {/* Subtitle */}
        <div className="flex flex-col items-center self-stretch w-full">
          <p className="[font-family:'Manrope',Helvetica] font-normal text-[#4c4546] text-xl text-center tracking-[0] leading-10">
            We do not follow trends. We
            <br />
            establish archetypes. Our journal is
            <br />a living document of the modern
            <br />
            sovereign woman.
          </p>
        </div>

        {/* Editorial Items List */}
        <div className="flex flex-col items-start gap-1 pt-4 pb-0 px-0 self-stretch w-full">
          {editorialItems.map((item) => (
            <div
              key={item.number}
              className="flex items-center justify-between px-4 py-10 self-stretch w-full border-b border-solid border-[#cfc4c566]"
            >
              <div className="flex items-start gap-4">
                {/* Number */}
                <span className="[font-family:'Manrope',Helvetica] font-normal text-[#735858] text-[10px] tracking-[0] leading-[15px] whitespace-nowrap mt-3.5">
                  {item.number}
                </span>
                {/* Title */}
                <h3 className="[font-family:'Newsreader',Helvetica] font-normal text-[#1a1c1a] text-3xl tracking-[0] leading-9 whitespace-pre-line">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
