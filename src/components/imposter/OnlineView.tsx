"use client";

import { Button } from "@/components/ui";
import type { RoomGameProps } from "@/components/games";
import { PhaseView } from "@/components/imposter/PhaseView";
import type { PlayerView } from "@/games/imposter/view";

/** Imposter im Online-Raum: Aktionen gehen als `action` an den Raum. */
export function ImposterOnlineView({ room, me, isHost, send, onRestart, onAbort }: RoomGameProps) {
  const view = room.view as PlayerView;
  return (
    <>
      <PhaseView view={view} me={me} isHost={isHost} clockOffset={room.clockOffset} send={send} onRestart={onRestart} />
      {view.phase !== "result" && isHost && (
        <Button variant="secondary" onClick={onAbort}>
          Spiel abbrechen (Host)
        </Button>
      )}
    </>
  );
}
