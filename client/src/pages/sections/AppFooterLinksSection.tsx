// Navigation and engagement link data
const navigationLinks = [
  { label: "Archives", href: "#" },
  { label: "The Philosophy", href: "#" },
];

const engagementLinks = [
  { label: "Provenance", href: "#" },
  { label: "Inquiry", href: "#" },
];

export const AppFooterLinksSection = (): JSX.Element => {
  return (
    <footer className="flex flex-col items-center pt-0 pb-12 px-0 self-stretch w-full bg-[#f4f3f1] border-t border-[#cfc4c566]">
      {/* Main footer content area */}
      <div className="flex flex-col items-start justify-between px-8 py-20 self-stretch w-full gap-12">
        {/* Brand description block */}
        <div className="inline-flex flex-col max-w-md items-start gap-4">
          <div className="items-start self-stretch flex flex-col w-full">
            <h2 className="[font-family:'Liberation_Serif-Regular',Helvetica] font-normal text-black text-5xl tracking-[-2.40px] leading-[48px] whitespace-nowrap">
              THE CURATOR
            </h2>
          </div>

          <div className="flex flex-col items-start self-stretch w-full">
            <p className="[font-family:'Liberation_Serif-Regular',Helvetica] font-normal text-[#735858] text-lg tracking-[0] leading-7">
              Curating the modern soul with intellectual
              <br />
              rigor and aesthetic excellence.
            </p>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-2 w-fit h-fit gap-12">
          {/* Navigation column */}
          <div className="w-fit h-fit inline-flex flex-col items-start gap-4">
            <div className="flex flex-col items-start pb-2 self-stretch w-full">
              <span className="[font-family:'Manrope',Helvetica] font-normal text-black text-[10px] tracking-[1.00px] leading-[15px]">
                NAVIGATION
              </span>
            </div>
            {navigationLinks.map((link) => (
              <div
                key={link.label}
                className="flex flex-col items-start self-stretch w-full"
              >
                <a
                  href={link.href}
                  className="[font-family:'Liberation_Serif-Regular',Helvetica] font-normal text-[#735858] text-lg tracking-[0] leading-7 underline whitespace-nowrap h-7 flex items-center"
                >
                  {link.label}
                </a>
              </div>
            ))}
          </div>

          {/* Engagement column */}
          <div className="w-fit h-fit inline-flex flex-col items-start gap-4">
            <div className="flex flex-col items-start pb-2 self-stretch w-full">
              <span className="[font-family:'Manrope',Helvetica] font-normal text-black text-[10px] tracking-[1.00px] leading-[15px]">
                ENGAGEMENT
              </span>
            </div>
            {engagementLinks.map((link) => (
              <div
                key={link.label}
                className="flex flex-col items-start self-stretch w-full"
              >
                <a
                  href={link.href}
                  className="[font-family:'Liberation_Serif-Regular',Helvetica] font-normal text-[#735858] text-lg tracking-[0] leading-7 underline whitespace-nowrap h-7 flex items-center"
                >
                  {link.label}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright notice */}
      <div className="flex flex-col w-[326px] items-start">
        <p className="[font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-[#735858] text-[10px] tracking-[1.60px] leading-[15px] whitespace-nowrap">
          © 2024 THE CURATOR. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
};
