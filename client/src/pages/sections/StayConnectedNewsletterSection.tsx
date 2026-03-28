import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const StayConnectedNewsletterSection = (): JSX.Element => {
  const [email, setEmail] = useState("");

  return (
    <section className="flex flex-col items-center gap-8 px-8 py-40 self-stretch w-full bg-black">
      {/* Heading */}
      <div className="flex flex-col items-center self-stretch w-full">
        <h2 className="[font-family:'Newsreader',Helvetica] font-normal text-[#a88989] text-4xl text-center tracking-[0] leading-10 whitespace-nowrap">
          Join the Inner Circle
        </h2>
      </div>

      {/* Subtitle */}
      <div className="flex flex-col items-center self-stretch w-full">
        <p className="[font-family:'Manrope',Helvetica] font-normal text-[#e1bebe] text-[10px] text-center tracking-[4.80px] leading-[15px] whitespace-nowrap">
          MONTHLY MISSIVES OF SUBSTANCE
        </p>
      </div>

      {/* Form */}
      <div className="flex flex-col w-full max-w-md items-start gap-4 pt-4 pb-0 px-0">
        {/* Email input */}
        <div className="flex flex-col items-start px-2 py-[17px] self-stretch w-full border border-solid border-[#a8898966] bg-transparent rounded-none">
          <Input
            type="email"
            placeholder="EMAIL ADDRESS"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border-none bg-transparent p-0 h-auto shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 [font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-gray-500 text-xs tracking-[1.20px] leading-normal placeholder:text-gray-500 placeholder:text-xs placeholder:[font-family:'Nimbus_Sans-Regular',Helvetica] placeholder:tracking-[1.20px]"
          />
        </div>

        {/* Submit button */}
        <Button
          className="w-full h-auto flex items-center justify-center py-4 bg-[#a88989] hover:bg-[#9a7a7a] rounded-none"
          onClick={() => {}}
        >
          <span className="[font-family:'Nimbus_Sans-Regular',Helvetica] font-normal text-black text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
            SUBMIT
          </span>
        </Button>
      </div>
    </section>
  );
};
