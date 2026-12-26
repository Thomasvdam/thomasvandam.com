import { Protest_Strike, Source_Sans_3 } from "next/font/google";

export const farawayDisplay = Protest_Strike({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-faraway-display",
  display: "swap",
});

export const farawayBody = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-faraway-body",
  display: "swap",
});
