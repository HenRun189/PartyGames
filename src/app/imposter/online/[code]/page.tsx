"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CategoryPicker, DEFAULT_SETTINGS, type Settings } from "@/components/imposter/CategoryPicker";
import { PhaseView } from "@/components/imposter/PhaseView";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { MIN_PLAYERS } from "@/games/imposter/engine";
import type { PlayerView } from "@/games/imposter/view";
import { normalizeRoomCode } from "@/lib/roomCode";
import { useStored, writeStored } from "@/lib/storage";
import { NAME_KEY, useRoom } from "@/lib/useRoom";

export default function OnlineRoomPage() {
  return (
    <Suspense fallback={<Page><p className="text-center text-neutral-500">Lade …</p></Page>}>
      <RoomFromUrl />
    </Suspense>
  );
}

function RoomFromUrl() {
  const params = useParams<{ code: string }>();
  const code = normalizeRoomCode(params.code ?? "");

  if (!code) {
    return (
      <Page>
        <p>Dieser Raumcode ist ungültig.</p>
        <Link href="/imposter/online" className="text-violet-500">
          Zurück
        </Link>
      </Page>
    );
  }
  return <Room code={code} />;
}

function Room({ code }: { code: string }) {
  const name = useStored(NAME_KEY);
  const [draft, setDraft] = useState("");

  if (!name) {
    return (
      <Page>
        <h1 className="text-2xl font-bold">Raum {code}</h1>
        <Card className="flex flex-col gap-2">
          <label htmlFor="name" className="font-semibold">
            Dein Name
          </label>
          <input
            id="name"
            className={inputClass}
            value={draft}
            maxLength={20}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button
            disabled={draft.trim() === ""}
            onClick={() => {
              writeStored(NAME_KEY, draft.trim());
            }}
          >
            Beitreten
          </Button>
        </Card>
      </Page>
    );
  }
  return <Connected code={code} name={name} onRename={() => writeStored(NAME_KEY, "")} />;
}

function Connected({ code, name, onRename }: { code: string; name: string; onRename(): void }) {
  const { lobby, view, me, send, error, connected } = useRoom(code, name);
  const [pick, setPick] = useState<Settings>(DEFAULT_SETTINGS);
  const [copied, setCopied] = useState(false);

  const header = (
    <div className="text-center">
      <p className="text-sm text-neutral-500">Raumcode</p>
      <p className="text-5xl font-extrabold tracking-widest">{code}</p>
    </div>
  );

  const errorBox = error && (
    <Card className="border-red-300 text-red-600 dark:border-red-900">
      <p>{error}</p>
      {!lobby && !view && (
        <Button variant="secondary" className="mt-3" onClick={onRename}>
          Anderen Namen wählen
        </Button>
      )}
    </Card>
  );

  if (view && me) {
    const imposterView = view.view as PlayerView;
    return (
      <Page>
        {header}
        {!connected && <p className="text-center text-amber-600">Verbindung wird wiederhergestellt …</p>}
        {errorBox}
        <PhaseView
          view={imposterView}
          me={me}
          onAnswer={(text) => send({ type: "action", action: { type: "answer", text } })}
          onVote={(targetId) => send({ type: "action", action: { type: "vote", targetId } })}
          onAccuse={(targetId) => send({ type: "action", action: { type: "accuse", targetId } })}
          canAccuse={lobby?.hostId === me.id}
          onStartVoting={() => send({ type: "action", action: { type: "startVoting" } })}
          onRestart={() => send({ type: "restart" })}
        />
        {imposterView.phase !== "result" && lobby?.hostId === me.id && (
          <Button
            variant="secondary"
            onClick={() => {
              if (window.confirm("Spiel abbrechen und zurück zur Lobby? Wer nicht verbunden ist, wird entfernt.")) {
                send({ type: "restart" });
              }
            }}
          >
            Spiel abbrechen (Host)
          </Button>
        )}
      </Page>
    );
  }

  if (lobby) {
    const isHost = me?.id === lobby.hostId;
    const enough = lobby.players.length >= MIN_PLAYERS;
    return (
      <Page>
        {header}
        <Button
          variant="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              /* Zwischenablage nicht verfügbar */
            }
          }}
        >
          {copied ? "Link kopiert ✓" : "Link zum Einladen kopieren"}
        </Button>
        {errorBox}
        <Card>
          <p className="mb-2 font-semibold">Spieler ({lobby.players.length}/10)</p>
          <ul className="flex flex-col gap-1">
            {lobby.players.map((p) => (
              <li key={p.id} className="break-all">
                {p.name}
                {p.id === lobby.hostId && <span className="text-neutral-500"> · Host</span>}
                {p.id === me?.id && <span className="text-neutral-500"> · du</span>}
              </li>
            ))}
          </ul>
        </Card>
        {isHost ? (
          <>
            <Card>
              <CategoryPicker settings={pick} onChange={setPick} />
            </Card>
            <Button
              disabled={!enough}
              onClick={() => {
                send({ type: "selectGame", gameId: "imposter", options: pick });
                send({ type: "start" });
              }}
            >
              {enough ? "Spiel starten" : `Noch ${MIN_PLAYERS - lobby.players.length} Spieler nötig`}
            </Button>
          </>
        ) : (
          <p className="text-center text-neutral-500">Warte, bis der Host das Spiel startet …</p>
        )}
      </Page>
    );
  }

  return (
    <Page>
      {header}
      {errorBox}
      {!error && (
        <p className="text-center text-neutral-500">
          {connected ? "Trete dem Raum bei …" : "Verbinde mit dem Server …"}
        </p>
      )}
    </Page>
  );
}
