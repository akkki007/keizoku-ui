import { Inter } from "next/font/google";
import { EffortSlider } from "@/components/ui/effort-slider";

const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter" });

export function EffortSliderDemo() {
  return (
    <div className={`${inter.variable} flex w-full justify-center`}>
      <EffortSlider
        className="text-[18px] max-sm:text-[15px]"
        help="More effort takes longer and thinks further."
      />
    </div>
  );
}
