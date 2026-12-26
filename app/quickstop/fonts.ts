import { League_Spartan, Poppins } from "next/font/google";

export const quickstopDisplay = League_Spartan({
  weight: ["500", "800"],
  subsets: ["latin"],
  variable: "--font-quickstop-display",
  display: "swap",
});

export const quickstopBody = Poppins({
  weight: ["500", "700"],
  subsets: ["latin"],
  variable: "--font-quickstop-body",
  display: "swap",
});
