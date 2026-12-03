import { RefObject, useEffect } from "react";
import { useScroll } from "../contexts/ScrollContext";
import { isMobileApp } from "../utils/browser-utils";

const KEYBOARD_DETECTION_DELAY = 300;
const ESTIMATED_KEYBOARD_HEIGHT_RATIO = 0.55;

const isTextField = (element: EventTarget | null) =>
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement && !["checkbox", "radio", "file"].includes(element.type));

const useMobileAppKeyboard = (chatRef: RefObject<HTMLElement>, enabled: boolean): void => {
  const { scrollToBottom } = useScroll();

  useEffect(() => {
    const vv = window.visualViewport;
    const chat = chatRef.current;
    if (!vv || !chat || !enabled || !isMobileApp() || !/Android/i.test(navigator.userAgent)) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;

    const setKeyboardOverlap = (value: number) => {
      chat.style.boxSizing = value ? "border-box" : "";
      chat.style.paddingBottom = value ? `${value}px` : "";
      scrollToBottom();
    };

    const handleTextFieldActivation = (event: Event) => {
      if (!isTextField(event.target) || chat.style.paddingBottom || timeout) return;
      const heightBeforeKeyboard = vv.height;
      timeout = setTimeout(() => {
        timeout = undefined;
        const webViewResized = vv.height < heightBeforeKeyboard;
        if (isTextField(document.activeElement) && !webViewResized) {
          setKeyboardOverlap(Math.round(heightBeforeKeyboard * ESTIMATED_KEYBOARD_HEIGHT_RATIO));
        }
      }, KEYBOARD_DETECTION_DELAY);
    };

    const handleFocusOut = () => {
      setTimeout(() => {
        if (!isTextField(document.activeElement) && chat.style.paddingBottom) setKeyboardOverlap(0);
      }, 0);
    };

    document.addEventListener("focusin", handleTextFieldActivation);
    document.addEventListener("click", handleTextFieldActivation);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener("focusin", handleTextFieldActivation);
      document.removeEventListener("click", handleTextFieldActivation);
      document.removeEventListener("focusout", handleFocusOut);
      chat.style.boxSizing = "";
      chat.style.paddingBottom = "";
    };
  }, [chatRef, enabled, scrollToBottom]);
};

export default useMobileAppKeyboard;
