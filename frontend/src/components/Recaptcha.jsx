import { useEffect, useRef } from "react";

const SCRIPT_ID = "recaptcha-script";

function loadScript() {
  return new Promise((resolve) => {
    if (window.grecaptcha?.render) return resolve(window.grecaptcha);
    window.__onRecaptchaLoad = () => resolve(window.grecaptcha);
    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = "https://www.google.com/recaptcha/api.js?onload=__onRecaptchaLoad&render=explicit&hl=es";
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

/** reCAPTCHA v2 ("No soy un robot"). Llama a `onChange(token)` o `onChange(null)` al expirar. */
export default function Recaptcha({ siteKey, onChange }) {
  const container = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    let widgetId;
    let cancelled = false;
    loadScript().then((grecaptcha) => {
      if (cancelled || !container.current) return;
      widgetId = grecaptcha.render(container.current, {
        sitekey: siteKey,
        callback: (token) => onChangeRef.current(token),
        "expired-callback": () => onChangeRef.current(null),
      });
    });
    return () => {
      cancelled = true;
      if (widgetId !== undefined) window.grecaptcha?.reset(widgetId);
    };
  }, [siteKey]);

  return <div ref={container} />;
}
