"use client";

import Script from "next/script";

const formId = "loandiskForm_osuaynW74Pb1OpxlHh5SjmZqQe3vTY";

type ResizeWindow = Window & {
  iFrameResize?: (
    options: { log: boolean },
    selector: string,
  ) => void;
};

export default function LoanDiskMembershipForm() {
  return (
    <>
      <iframe
        id={formId}
        src="https://x.loandisk.com/form_api/iframe.php?formSlug=osuaynW74Pb1OpxlHh5SjmZqQe3vTY"
        title="YPA Wealth Depot membership application"
        height="500"
        style={{ width: "100%", border: 0 }}
        scrolling="no"
        allow="fullscreen"
        allowFullScreen
        frameBorder="0"
      />
      <Script
        src="https://x.loandisk.com/admin/form_api/assets/js/iframe-resizer/iframeResizer.min.js"
        strategy="afterInteractive"
        onLoad={() => {
          (window as ResizeWindow).iFrameResize?.(
            { log: false },
            `#${formId}`,
          );
        }}
      />
    </>
  );
}
