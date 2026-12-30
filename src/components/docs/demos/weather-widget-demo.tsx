"use client";

import { useId, useState, type ReactNode } from "react";
import { Cloud, CloudLightning, CloudRain, CloudSun, Sun, type LucideIcon } from "lucide-react";
import { Anonymous_Pro, Inter } from "next/font/google";
import {
  WEATHER_CONDITIONS,
  WeatherWidget,
  type WeatherCondition,
  type WeatherHour,
} from "@/components/block/weather-widget";

/* Loaded here rather than in the root layout: these two faces belong to the
   widget, and no other page should pay for them. */
const anonymousPro = Anonymous_Pro({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anonymous-pro",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const HOURS = ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];

const hourly = (...temperatures: number[]): WeatherHour[] =>
  HOURS.map((time, index) => ({ time, temperature: temperatures[index] }));

interface Reading {
  Icon: LucideIcon;
  temperature: number;
  summary: ReactNode;
  forecast: WeatherHour[];
}

const READINGS: Record<WeatherCondition, Reading> = {
  Sunny: {
    Icon: Sun,
    temperature: 28,
    summary: (
      <>
        Clear skies are expected <strong>until sunset</strong>
      </>
    ),
    forecast: hourly(28, 29, 29, 28, 27, 25, 23, 22),
  },
  Cloudy: {
    Icon: Cloud,
    temperature: 15,
    summary: (
      <>
        No rain is expected in the next <strong>2 hours</strong>
      </>
    ),
    forecast: hourly(14, 14, 13, 12, 12, 11, 10, 10),
  },
  Rainy: {
    Icon: CloudRain,
    temperature: 12,
    summary: (
      <>
        Rain is expected for the next <strong>3 hours</strong>
      </>
    ),
    forecast: hourly(12, 11, 11, 11, 12, 11, 10, 9),
  },
  "Partly Cloudy": {
    Icon: CloudSun,
    temperature: 21,
    summary: (
      <>
        Sunny spells are expected <strong>all afternoon</strong>
      </>
    ),
    forecast: hourly(21, 22, 22, 21, 20, 18, 17, 16),
  },
  Thunderstorm: {
    Icon: CloudLightning,
    temperature: 17,
    summary: (
      <>
        Storms are expected in the next <strong>2 hours</strong>
      </>
    ),
    forecast: hourly(17, 16, 15, 15, 14, 14, 13, 13),
  },
};

export function WeatherWidgetDemo({ animated }: { animated?: boolean }) {
  const [condition, setCondition] = useState<WeatherCondition>("Cloudy");
  const { temperature, summary, forecast } = READINGS[condition];
  const group = useId();

  return (
    <div
      className={`${anonymousPro.variable} ${inter.variable} flex w-full flex-col items-center gap-3`}
    >
      <WeatherWidget
        condition={condition}
        location="Chiplun"
        temperature={temperature}
        summary={summary}
        forecast={forecast}
        animated={animated}
      />
      <fieldset className="m-0 flex min-w-0 gap-0.5 rounded-full border-0 bg-[#020202] p-1">
        <legend className="sr-only">Weather condition</legend>
        {WEATHER_CONDITIONS.map((name) => {
          const { Icon } = READINGS[name];
          return (
            <label
              key={name}
              title={name}
              className="relative grid h-8 w-11 cursor-pointer place-items-center rounded-full text-[#969696] transition-colors duration-[var(--k-dur-1)] hover:text-white has-checked:bg-[#2c2c2c] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-white"
            >
              <input
                type="radio"
                name={group}
                value={name}
                checked={condition === name}
                onChange={() => setCondition(name)}
                className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
              />
              <span className="sr-only">{name}</span>
              <Icon aria-hidden className="size-4" />
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
