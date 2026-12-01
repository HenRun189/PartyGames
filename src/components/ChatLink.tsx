"use client";

import { useSyncExternalStore } from "react";

/** Adresse des Chats (GigaChat auf derselben Domain). Ohne Wert (lokale Entwicklung) gibt es keinen Knopf. */
const CHAT_URL = process.env.NEXT_PUBLIC_CHAT_URL;

const subscribe = () => () => {};

/** Knopf „Zum Chat“; im Chat-Fenster selbst (eingebettet) überflüssig und daher ausgeblendet. */
export function ChatLink() {
  const embedded = useSyncExternalStore(subscribe, () => window.self !== window.top, () => true);
  if (!CHAT_URL || embedded) return null;
  return (
    <a
      href={CHAT_URL}
      className="fixed right-3 top-3 z-10 rounded-full bg-neutral-800 px-3 py-1.5 text-sm font-bold text-neutral-100 shadow-[0_3px_0_0_rgb(0_0_0/0.35)] hover:bg-neutral-700"
    >
      💬 Chat
    </a>
  );
}
