import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vector Chatbot",
  description: `A chatbot implementation in NextJS which targets the overall system flow from data collection, vector embedding
               creation, saving in a vector DB, vector query and final result generation`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
