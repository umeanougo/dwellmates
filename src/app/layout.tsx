import { release } from "@/shared/contracts/version";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./globals.css";
export const metadata = {
  title: "Dwellmates • Roommates & rentals in the GTA",
  description: "Find your place. Find your people.",
  other: { "application-version": release },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA">
      <body>{children}</body>
    </html>
  );
}
