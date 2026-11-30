import Script from "next/script";
import { siteContent } from "./site-content";

export default function Home() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: siteContent }} />
      <Script src="/script.js" strategy="afterInteractive" />
    </>
  );
}
