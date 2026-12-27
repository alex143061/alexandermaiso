import { useEffect } from "react";

// Structured data, so that search engines and AI answer engines can read the page.
export const useJsonLd = (data) => {
  const text = JSON.stringify(data);

  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = text;
    document.head.appendChild(script);
    return () => script.remove();
  }, [text]);
};
