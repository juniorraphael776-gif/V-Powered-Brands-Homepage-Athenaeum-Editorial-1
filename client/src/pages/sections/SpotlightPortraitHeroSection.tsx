import { Button } from "@/components/ui/button";

export const SpotlightPortraitHeroSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-start justify-center min-h-screen px-0 relative self-stretch w-full bg-black overflow-hidden">
      {/* Background hero image with opacity overlay */}
      <div className="absolute w-full h-full top-0 left-0 opacity-40 bg-[url(/figmaAssets/hero-visual.png)] bg-cover bg-[50%_50%]" />

      {/* Content container */}
      <div className="flex flex-col max-w-6xl items-start gap-6 px-8 py-0 relative w-full">
        {/* Eyebrow label */}
        <div className="flex flex-col items-start relative self-stretch w-full">
          <p className="relative flex items-center self-stretch [font-family:'Manrope',Helvetica] font-normal text-[#a88989] text-xs tracking-[3.20px] leading-4">
            A BOSTON LAUNCH
          </p>
        </div>

        {/* Main heading */}
        <div className="flex flex-col items-start relative self-stretch w-full">
          <h1 className="relative self-stretch [font-family:'Newsreader',Helvetica] font-normal text-[#a88989] text-6xl tracking-[-3.00px] leading-[75px]">
            THE NEW
            <br />
            SOVEREIGNTY
          </h1>
        </div>

        {/* CTA and description */}
        <div className="flex flex-col items-start gap-8 pt-6 pb-0 px-0 relative self-stretch w-full">
          {/* CTA Button */}
          <Button
            className="inline-flex flex-col items-center justify-center px-12 py-5 h-auto bg-[#e1bebe] hover:bg-[#d4aeae] rounded-none"
            variant="ghost"
          >
            <span className="flex items-center justify-center [font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-black text-xs text-center tracking-[2.40px] leading-4 whitespace-nowrap">
              SECURE SEAT
            </span>
          </Button>

          {/* Description text */}
          <div className="inline-flex flex-col max-w-md items-start">
            <p className="[font-family:'Liberation_Serif-Regular',Helvetica] font-normal text-[#a88989cc] text-xl tracking-[0] leading-[32.5px]">
              A definitive reclamation of the female
              <br />
              narrative. We are building the
              <br />
              architecture of the modern soul.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
