"use client";

import PartySocket from "partysocket";
import { useCallback, useEffect, useRef, useState } from "react";
import { readStored, writeStored } from "@/lib/storage";
import type { ClientMessage, ServerMessage } from "@/lib/protocol";
import type { Player } from "@/games/types";

const ID_KEY_PREFIX = "partygames.playerId.";
const SECRET_KEY = "partygames.secret";
export const NAME_KEY = "partygames.name";

/**
 * Raumserver: lokal ein eigener Node-Prozess (`npm run dev:ws`, Port 3101). Live läuft er hinter
 * nginx unter derselben Adresse wie die Seite (`<host>/<basePath>/ws/<Raumcode>`).
 */
const WS_HOST_OVERRIDE = process.env.NEXT_PUBLIC_WS_HOST;
const WS_PREFIX = process.env.NEXT_PUBLIC_WS_PREFIX;

function socketTarget(): { host: string; prefix?: string } {
  if (WS_HOST_OVERRIDE) return { host: WS_HOST_OVERRIDE, prefix: WS_PREFIX };
  return { host: window.location.host, prefix: WS_PREFIX ?? "ws" };
}

function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback für unsichere Kontexte (z. B. Test über http im lokalen Netz)
  return Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join("-");
}

function stableValue(key: string): string {
  const existing = readStored(key);
  if (existing) return existing;
  const fresh = randomId();
  writeStored(key, fresh);
  return fresh;
}

/**
 * Spieler-ID (öffentlich, steht in Lobby und Sichten) und Secret (nur dieser Browser + Server).
 * Die ID ist pro Raum zufällig, damit niemand eine ID in einem Raum vorab besetzen kann, bevor
 * die Person dort beitritt. Beides bleibt pro Browser stabil, damit ein Wiedereinstieg dieselbe
 * Rolle bekommt; übernehmen kann eine ID nur, wer auch das Secret kennt.
 */
export function getCredentials(code: string): { playerId: string; secret: string } {
  return { playerId: stableValue(ID_KEY_PREFIX + code), secret: stableValue(SECRET_KEY) };
}

export type Lobby = { players: Player[]; hostId: string; gameId: string; options: unknown };

/** Aktuelle Spielsicht; `view` ist spielspezifisch und wird von der Spiel-Oberfläche gecastet. */
export type RoomView = {
  gameId: string;
  view: unknown;
  /** Frist in Serverzeit (ms) oder `null`. */
  deadline: number | null;
  /** Serveruhr minus lokale Uhr (ms): `Date.now() + clockOffset` ist die Serverzeit. */
  clockOffset: number;
};

/**
 * Verbindet zum Raum. Der Name ist freiwillig (leer = der Server vergibt „Spieler N“) und wird erst
 * beim Verbinden aus dem Speicher gelesen, damit ein erst nach dem Laden bekannter Name nicht doppelt beitritt.
 */
export function useRoom(code: string) {
  const [lobby, setLobby] = useState<Lobby | null>(null);
  const [view, setView] = useState<RoomView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<PartySocket | null>(null);
  // Wird nur auf dem Client gemountet (Name kommt aus localStorage), daher ist ein Lazy-Init sicher.
  const [credentials] = useState(() => getCredentials(code));

  useEffect(() => {
    const socket = new PartySocket({ ...socketTarget(), room: code });
    socketRef.current = socket;

    socket.addEventListener("open", () => {
      setConnected(true);
      // Bei jedem (Wieder-)Verbinden erneut beitreten, damit der Server die Sicht zurückschickt.
      socket.send(
        JSON.stringify({ type: "join", ...credentials, name: readStored(NAME_KEY) ?? "" } satisfies ClientMessage),
      );
    });
    socket.addEventListener("close", () => setConnected(false));
    socket.addEventListener("message", (event: MessageEvent) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (msg.type === "error") {
        setError(msg.message);
        return;
      }
      setError(null);
      if (msg.type === "lobby") {
        setLobby({ players: msg.players, hostId: msg.hostId, gameId: msg.gameId, options: msg.options });
        setView(null);
      } else {
        setLobby((prev) => ({
          players: msg.players,
          hostId: msg.hostId,
          gameId: msg.gameId,
          options: prev?.options ?? null,
        }));
        setView({
          gameId: msg.gameId,
          view: msg.view,
          deadline: msg.deadline,
          clockOffset: msg.now - Date.now(),
        });
      }
    });

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [code, credentials]);

  const send = useCallback((msg: ClientMessage) => {
    socketRef.current?.send(JSON.stringify(msg));
  }, []);

  const me = lobby?.players.find((p) => p.id === credentials.playerId) ?? null;

  return { lobby, view, me, send, error, connected };
}
