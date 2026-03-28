export const CuratedProfileSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-start px-8 py-32 self-stretch w-full bg-[#faf9f6]">
      <div className="flex flex-col w-full gap-16">
        {/* Text Content Block */}
        <div className="flex flex-col w-full gap-0 min-h-[450.25px] relative">
          {/* Section label */}
          <span className="[font-family:'Manrope',Helvetica] font-normal text-[#735858] text-xs tracking-[3.20px] leading-4 whitespace-nowrap mb-16">
            SECTION 01
          </span>

          {/* Heading */}
          <h2 className="[font-family:'Newsreader',Helvetica] font-light text-black text-5xl tracking-[0] leading-[48px] mb-8">
            A Curation of
            <br />
            Self
          </h2>

          {/* Body text */}
          <p className="[font-family:'Manrope',Helvetica] font-normal text-[#4c4546] text-lg tracking-[0] leading-[29.2px] max-w-sm mb-8">
            True power is quiet. It lives in the
            <br />
            spaces between what we do and who
            <br />
            we are. Our approach integrates
            <br />
            intellectual rigor with aesthetic
            <br />
            refinement.
          </p>

          {/* Explore Philosophy link */}
          <div className="flex flex-col w-32 items-start pt-8 pb-0 px-0 border-t border-[#cfc4c566]">
            <span className="[font-family:'Manrope',Helvetica] font-normal text-black text-[10px] tracking-[1.00px] leading-[15px] whitespace-nowrap cursor-pointer">
              EXPLORE PHILOSOPHY
            </span>
          </div>
        </div>

        {/* Portrait Image Block */}
        <div className="w-full bg-[#f4f3f1]">
          <div
            className="w-full h-[407.5px] opacity-90 bg-cover bg-center"
            style={{
              backgroundImage: "url(/figmaAssets/editorial-portrait.png)",
            }}
          />
        </div>
      </div>
    </section>
  );
};
