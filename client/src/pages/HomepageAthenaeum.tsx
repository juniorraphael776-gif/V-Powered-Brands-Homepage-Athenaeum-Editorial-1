import { AppFooterLinksSection } from "./sections/AppFooterLinksSection";
import { CuratedProfileSection } from "./sections/CuratedProfileSection";
import { EditorialPathNarrativeSection } from "./sections/EditorialPathNarrativeSection";
import { SpotlightPortraitHeroSection } from "./sections/SpotlightPortraitHeroSection";
import { StayConnectedNewsletterSection } from "./sections/StayConnectedNewsletterSection";
import { UpcomingExperiencesSection } from "./sections/UpcomingExperiencesSection";

// Navigation tab data for the bottom nav bar
const navTabs = [
  {
    icon: "/figmaAssets/container.svg",
    label: "JOURNAL",
    labelClass:
      "w-[59.49px] [font-family:'Nimbus_Sans-Bold',Helvetica] font-bold text-black",
    active: true,
  },
  {
    icon: "/figmaAssets/container-3.svg",
    label: "RITUALS",
    labelClass:
      "w-[52.42px] [font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-[#735858]",
    active: false,
  },
  {
    icon: "/figmaAssets/container-1.svg",
    label: "SANCTUARY",
    labelClass:
      "w-[74.59px] [font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-[#735858]",
    active: false,
  },
  {
    icon: "/figmaAssets/container-2.svg",
    label: "PROFILE",
    labelClass:
      "w-[53.53px] [font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-[#735858]",
    active: false,
  },
];

export const HomepageAthenaeum = (): JSX.Element => {
  return (
    <div className="flex flex-col items-start relative bg-[#faf9f6] w-full">
      {/* Top navigation bar - sticky at the top */}
      <header className="sticky top-0 left-0 z-50 flex flex-col w-full items-start bg-[#faf9f6cc] border-b border-[#cfc4c566] backdrop-blur-md backdrop-brightness-[100%] [-webkit-backdrop-filter:blur(12px)_brightness(100%)]">
        <div className="flex items-center justify-between px-8 py-4 relative self-stretch w-full">
          <div className="inline-flex items-center gap-4 relative flex-[0_0_auto]">
            <img
              className="relative flex-[0_0_auto]"
              alt="Container"
              src="/figmaAssets/container-4.svg"
            />
            <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
              <div className="relative flex items-center w-[151.05px] h-8 mt-[-1.00px] [font-family:'Liberation_Serif-Regular',Helvetica] font-normal text-black text-2xl tracking-[-1.20px] leading-8 whitespace-nowrap">
                THE CURATOR
              </div>
            </div>
          </div>

          <div className="inline-flex flex-col items-center justify-center px-6 py-2 relative flex-[0_0_auto] bg-black cursor-pointer">
            <div className="relative flex items-center justify-center w-[74.03px] h-[15px] mt-[-1.00px] [font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-[#e1bebe] text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
              ADMITTANCE
            </div>
          </div>
        </div>
      </header>

      {/* Main content sections */}
      <main className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
        <SpotlightPortraitHeroSection />
        <CuratedProfileSection />
        <UpcomingExperiencesSection />
        <EditorialPathNarrativeSection />
        <StayConnectedNewsletterSection />
        <AppFooterLinksSection />
      </main>

      {/* Bottom navigation bar - fixed at the bottom */}
      <nav className="fixed bottom-0 left-0 z-50 flex w-full items-end gap-[33.5px] pl-[24.73px] pr-[24.78px] pt-3.5 pb-4 bg-[#faf9f6e6] border-t border-[#cfc4c566] shadow-[0px_-4px_40px_#1a1c1a0a] backdrop-blur backdrop-brightness-[100%] [-webkit-backdrop-filter:blur(8px)_brightness(100%)]">
        {navTabs.map((tab, index) => (
          <div
            key={`nav-tab-${index}`}
            className={`inline-flex flex-col items-center justify-center relative flex-[0_0_auto] cursor-pointer${index === 0 ? " h-[41px] justify-center pt-0 pb-0.5 px-0" : ""}${index === navTabs.length - 1 ? " mr-[-0.04px]" : ""}`}
          >
            <div className="inline-flex flex-col items-center justify-center relative flex-[0_0_auto]">
              <img
                className="relative flex-[0_0_auto]"
                alt="Container"
                src={tab.icon}
              />
              <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                <div
                  className={`relative flex items-center h-[15px] mt-[-1.00px] text-[10px] tracking-[1.60px] leading-[15px] whitespace-nowrap ${tab.labelClass}`}
                >
                  {tab.label}
                </div>
              </div>
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
};
