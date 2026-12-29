import { Anonymous_Pro, Inter } from "next/font/google";
import { WeatherWidget, type WeatherHour } from "@/components/block/weather-widget";

/* Loaded here rather than in the root layout: these two faces belong to the
   widget, and no other page should pay for them. */
const anonymousPro = Anonymous_Pro({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anonymous-pro",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const FORECAST: WeatherHour[] = [
  { time: "13:00", temperature: 14 },
  { time: "14:00", temperature: 14 },
  { time: "15:00", temperature: 13 },
  { time: "16:00", temperature: 12 },
  { time: "17:00", temperature: 12 },
  { time: "18:00", temperature: 11 },
  { time: "19:00", temperature: 10 },
  { time: "20:00", temperature: 10 },
];

export function WeatherWidgetDemo({ animated }: { animated?: boolean }) {
  return (
    <div className={`${anonymousPro.variable} ${inter.variable} flex w-full justify-center`}>
      <WeatherWidget
        temperature={15}
        summary={
          <>
            No rain is expected in the next <strong>2 hours</strong>
          </>
        }
        forecast={FORECAST}
        animated={animated}
      />
    </div>
  );
}
