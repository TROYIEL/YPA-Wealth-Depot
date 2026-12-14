"use client";

import Script from "next/script";

const formId = "loandiskForm_v8EeBUjLlopATxQRk37mOb6hSgYJV1";

type ResizeWindow = Window & {
  iFrameResize?: (
    options: { log: boolean },
    selector: string,
  ) => void;
};

export default function LoanDiskLoanForm() {
  return (
    <>
      <iframe
        id={formId}
        src="https://x.loandisk.com/form_api/iframe.php?formSlug=v8EeBUjLlopATxQRk37mOb6hSgYJV1"
        title="YPA Wealth Depot loan application"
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
