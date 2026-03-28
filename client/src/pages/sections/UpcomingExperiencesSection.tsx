import { Button } from "@/components/ui/button";

export const UpcomingExperiencesSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-start gap-20 px-0 py-32 relative self-stretch w-full bg-[#f4f3f1]">
      {/* Section Header */}
      <div className="flex flex-col items-start gap-4 px-8 py-0 relative self-stretch w-full">
        <div className="items-start relative self-stretch flex flex-col w-full">
          <p className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Manrope',Helvetica] font-normal text-[#735858] text-xs tracking-[3.20px] leading-4">
            THE SCHEDULE
          </p>
        </div>

        <div className="flex flex-col items-start relative self-stretch w-full">
          <h2 className="relative self-stretch mt-[-1.00px] [font-family:'Newsreader',Helvetica] font-normal text-black text-5xl tracking-[0] leading-[48px]">
            Upcoming
            <br />
            Experiences
          </h2>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="flex flex-col gap-4 px-8 py-0 w-full">
        {/* Card 1: Boston Launch Event */}
        <div
          className="relative w-full bg-black overflow-hidden"
          style={{ minHeight: "183.38px" }}
        >
          {/* Background image */}
          <div className="relative self-stretch w-full h-[183.38px] opacity-60 bg-[url(/figmaAssets/boston-launch-event.png)] bg-cover bg-[50%_50%]" />

          {/* Overlay content */}
          <div className="flex flex-col w-full items-start justify-end p-12 absolute bottom-0 left-0 top-0">
            <div className="flex flex-col max-w-sm items-start pt-0 pb-6 px-0 relative w-full">
              <p className="relative self-stretch mt-[-1.00px] [font-family:'Manrope',Helvetica] font-normal text-[#e3e2e0] text-sm tracking-[0] leading-5">
                A night of connection and
                <br />
                intellectual provocation at the
                <br />
                heart of the city.
              </p>
            </div>

            <Button
              className="h-auto inline-flex flex-col items-center justify-center px-8 py-3 bg-white hover:bg-white/90 rounded-none"
              variant="ghost"
            >
              <span className="[font-family:'Manrope',Helvetica] font-normal text-black text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
                REQUEST ADMITTANCE
              </span>
            </Button>
          </div>
        </div>

        {/* Card 2: Workshop Ritual */}
        <div
          className="relative w-full bg-[#e3e2e0] overflow-hidden"
          style={{ height: "326px" }}
        >
          {/* Background image */}
          <div className="relative self-stretch w-full h-[326px] bg-[url(/figmaAssets/workshop-ritual.png)] bg-cover bg-[50%_50%]" />

          {/* Overlay content */}
          <div className="flex flex-col w-full h-full items-start justify-between p-8 absolute top-0 left-0">
            <div className="flex flex-col items-start relative self-stretch w-full">
              <p className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Manrope',Helvetica] font-normal text-[#735858] text-[10px] tracking-[3.20px] leading-[15px]">
                VIRTUAL
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 relative self-stretch w-full">
              <div className="flex flex-col items-start relative self-stretch w-full">
                <h3 className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Newsreader',Helvetica] font-normal text-[#1a1c1a] text-2xl tracking-[0] leading-8">
                  The Ritual Series
                </h3>
              </div>

              <div className="flex flex-col items-start relative self-stretch w-full">
                <p className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Manrope',Helvetica] font-normal text-[#4c4546] text-xs tracking-[0] leading-4">
                  Digital modules for daily grounding.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: The Archives */}
        <div className="w-full bg-[#fbd7d7]" style={{ height: "326px" }}>
          <div className="flex flex-col w-full h-full items-center justify-center p-8">
            <img
              className="flex-[0_0_auto]"
              alt="Margin"
              src="/figmaAssets/margin.svg"
            />

            <div className="inline-flex pt-0 pb-2 px-0 flex-col items-start">
              <div className="inline-flex flex-col items-center">
                <h3 className="flex items-center justify-center w-[134.06px] h-8 mt-[-1.00px] [font-family:'Newsreader',Helvetica] font-normal text-[#1a1c1a] text-2xl text-center tracking-[0] leading-8 whitespace-nowrap">
                  The Archives
                </h3>
              </div>
            </div>

            <div className="inline-flex flex-col items-start pt-0 pb-6 px-0">
              <div className="inline-flex flex-col items-center">
                <p className="flex items-center justify-center w-[235.19px] h-4 mt-[-1.00px] [font-family:'Manrope',Helvetica] font-normal text-[#735858] text-xs text-center tracking-[0] leading-4 whitespace-nowrap">
                  A collection of past dialogues and insights.
                </p>
              </div>
            </div>

            <div className="inline-flex flex-col items-center border-b border-solid border-[#735858] cursor-pointer">
              <span className="flex items-center justify-center w-[99.16px] h-[15px] mt-[-1.00px] [font-family:'Manrope',Helvetica] font-normal text-[#735858] text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
                VIEW REPOSITORY
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Retreat */}
        <div
          className="w-full bg-[#f4f3f1] overflow-hidden"
          style={{ height: "183.38px" }}
        >
          <div className="flex w-full h-full items-center">
            {/* Left text content */}
            <div className="flex flex-col items-start justify-center p-8 relative flex-1 self-stretch overflow-hidden">
              <div className="flex flex-col items-start pb-2 relative self-stretch w-full">
                <h3 className="relative flex items-center self-stretch [font-family:'Newsreader',Helvetica] font-normal text-[#1a1c1a] text-4xl tracking-[0] leading-10">
                  Retreat
                </h3>
              </div>

              <div className="flex flex-col items-start relative self-stretch w-full">
                <p className="relative self-stretch [font-family:'Manrope',Helvetica] font-normal text-[#4c4546] text-sm tracking-[0] leading-5">
                  Three
                  <br />
                  days of
                  <br />
                  silence
                  <br />
                  and
                  <br />
                  strategic
                  <br />
                  alignment
                  <br />
                  in the
                </p>
              </div>
            </div>

            {/* Right image */}
            <div className="flex flex-col items-start justify-center relative flex-1 self-stretch">
              <div className="flex-1 self-stretch w-full bg-[url(/figmaAssets/retreat-visual.png)] bg-cover bg-[50%_50%]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
