"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { generateRoomCode, normalizeRoomCode } from "@/lib/roomCode";
import { writeStored, useStored } from "@/lib/storage";
import { NAME_KEY } from "@/lib/useRoom";

export default function OnlineStartPage() {
  const router = useRouter();
  const stored = useStored(NAME_KEY);
  const [draft, setDraft] = useState<string | null>(null);
  const name = draft ?? stored ?? "";
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function go(target: string) {
    if (name.trim() === "") {
      setError("Bitte gib zuerst deinen Namen ein.");
      return;
    }
    writeStored(NAME_KEY, name.trim());
    router.push(`/imposter/online/${target}`);
  }

  function join() {
    const normalized = normalizeRoomCode(code);
    if (!normalized) {
      setError("Der Code hat 4 Zeichen (Buchstaben und Ziffern, ohne O, I, 0, 1).");
      return;
    }
    go(normalized);
  }

  return (
    <Page>
      <Link href="/" className="text-sm text-neutral-500">
        ← Zurück
      </Link>
      <h1 className="text-2xl font-bold">Imposter – online</h1>
      <Card className="flex flex-col gap-2">
        <label htmlFor="name" className="font-semibold">
          Dein Name
        </label>
        <input
          id="name"
          className={inputClass}
          value={name}
          maxLength={20}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="z. B. Anna"
        />
      </Card>
      <Button onClick={() => go(generateRoomCode())}>Neuen Raum erstellen</Button>
      <Card className="flex flex-col gap-2">
        <label htmlFor="code" className="font-semibold">
          Oder einem Raum beitreten
        </label>
        <input
          id="code"
          className={`${inputClass} text-center text-2xl tracking-widest uppercase`}
          value={code}
          maxLength={4}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="CODE"
          autoCapitalize="characters"
          autoComplete="off"
        />
        <Button variant="secondary" onClick={join}>
          Beitreten
        </Button>
      </Card>
      {error && <p className="text-red-600">{error}</p>}
    </Page>
  );
}
