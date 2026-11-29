"use client";

import Link from "next/link";
import { Suspense, useState, useSyncExternalStore } from "react";
import { GamePicker } from "@/components/GamePicker";
import { gameUi } from "@/components/games";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { games } from "@/games/registry";
import { normalizeRoomCode } from "@/lib/roomCode";
import { useStored, writeStored } from "@/lib/storage";
import { NAME_KEY, useRoom } from "@/lib/useRoom";

/**
 * Der Raumcode steht im Pfad (`…/online/XLCY`). Bei statischem Hosting liefert nginx für jeden
 * Code dieselbe Seite aus, deshalb wird er hier direkt aus der Adresse gelesen statt aus den Routen-Parametern.
 */
function useCodeFromPath(): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.pathname.split("/").filter(Boolean).pop() ?? "",
    () => null,
  );
}

export function RoomClient() {
  return (
    <Suspense fallback={<Page><p className="text-center text-neutral-500">Lade …</p></Page>}>
      <RoomFromUrl />
    </Suspense>
  );
}

function RoomFromUrl() {
  const raw = useCodeFromPath();
  if (raw === null) {
    return (
      <Page>
        <p className="text-center text-neutral-500">Lade …</p>
      </Page>
    );
  }
  const code = normalizeRoomCode(raw);

  if (!code) {
    return (
      <Page>
        <p>Dieser Raumcode ist ungültig.</p>
        <Link href="/online" className="text-violet-500">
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

  const ui = gameUi[view?.gameId ?? lobby?.gameId ?? ""];

  if (view && me && lobby && ui) {
    const isHost = lobby.hostId === me.id;
    return (
      <Page>
        {header}
        {!connected && <p className="text-center text-amber-600">Verbindung wird wiederhergestellt …</p>}
        {errorBox}
        <ui.OnlineView
          room={view}
          me={me}
          players={lobby.players}
          isHost={isHost}
          send={(action) => send({ type: "action", action })}
          onRestart={() => send({ type: "restart" })}
          onAbort={() => {
            if (window.confirm("Spiel abbrechen und zurück zur Lobby? Wer nicht verbunden ist, wird entfernt.")) {
              send({ type: "restart" });
            }
          }}
        />
      </Page>
    );
  }

  if (lobby) {
    const isHost = me?.id === lobby.hostId;
    const mod = games[lobby.gameId];
    const enough = lobby.players.length >= mod.minPlayers;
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
        <Card className="flex flex-col gap-3">
          <p className="font-semibold">Spiel</p>
          <GamePicker
            gameId={lobby.gameId}
            canChoose={isHost}
            onSelect={(gameId) => {
              if (gameId !== lobby.gameId) send({ type: "selectGame", gameId });
            }}
          />
        </Card>
        {isHost ? (
          <>
            {ui && (
              <Card>
                <ui.Options
                  options={lobby.options}
                  onChange={(options) => send({ type: "selectGame", gameId: lobby.gameId, options })}
                />
              </Card>
            )}
            <Button disabled={!enough} onClick={() => send({ type: "start" })}>
              {enough ? "Spiel starten" : `Noch ${mod.minPlayers - lobby.players.length} Spieler nötig`}
            </Button>
          </>
        ) : (
          <>
            {ui && <p className="text-center text-sm text-neutral-500">{ui.summary(lobby.options)}</p>}
            <p className="text-center text-neutral-500">Warte, bis der Host das Spiel startet …</p>
          </>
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
