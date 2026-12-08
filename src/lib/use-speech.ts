"use client";

import { useCallback, useEffect, useState } from "react";

/** 挑一個聽起來像年輕女老師的英文語音（依瀏覽器／作業系統而不同） */
function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const en = voices.filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith("en"));
  const preferred = [/aria/i, /jenny/i, /samantha/i, /google us english/i, /zira/i, /female/i];
  for (const re of preferred) {
    const v = en.find((x) => re.test(x.name));
    if (v) return v;
  }
  return en.find((v) => v.lang.toLowerCase().includes("us")) ?? en[0];
}

/** 用瀏覽器內建的語音合成唸英文 */
export function useSpeech(enabled: boolean) {
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.95;
      u.pitch = 1.15;
      const voice = pickVoice();
      if (voice) u.voice = voice;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    },
    [enabled],
  );

  // 關掉語音或離開頁面時停止朗讀
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (!enabled) synth.cancel();
    return () => synth.cancel();
  }, [enabled]);

  return { speak, stop, speaking: enabled && speaking };
}

/** 打字機效果：key 改變時從頭開始一個字一個字顯示 */
export function useTypewriter(text: string, key: string, msPerChar = 28) {
  const [state, setState] = useState({ key, count: 0 });
  const count = state.key === key ? state.count : 0;
  const typing = count < text.length;

  useEffect(() => {
    if (!typing) return;
    const id = window.setTimeout(() => {
      setState((prev) => ({ key, count: (prev.key === key ? prev.count : 0) + 1 }));
    }, msPerChar);
    return () => window.clearTimeout(id);
  }, [typing, count, key, msPerChar]);

  return { shown: text.slice(0, count), typing };
}
