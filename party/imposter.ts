import type * as Party from "partykit/server";
import { getCategory } from "../src/content/imposter/categories";
import { createGame, reduce, sanitizeName, MAX_PLAYERS, MIN_PLAYERS } from "../src/games/imposter/engine";
import {
  PLAYER_ID_PATTERN,
  SECRET_PATTERN,
  parseClientMessage,
  type ClientMessage,
  type ServerMessage,
} from "../src/games/imposter/protocol";
import { pickPair } from "../src/games/imposter/setup";
import type { GameState, Player } from "../src/games/imposter/types";
import { viewFor } from "../src/games/imposter/view";

export type Outgoing = Array<{ to: string; msg: ServerMessage }>;

type Member = { id: string; secret: string; name: string; connectionId: string | null };

/**
 * Raumlogik ohne Netzwerk: nimmt Nachrichten pro Verbindung entgegen und liefert zurück,
 * wer welche Nachricht bekommt. Der PartyKit-Server unten verdrahtet das nur mit WebSockets.
 */
export class ImposterRoom {
  private members: Member[] = [];
  private connToPlayer = new Map<string, string>();
  private hostId = "";
  private game: GameState | null = null;

  constructor(private rng: () => number = Math.random) {}

  handle(conn: string, msg: ClientMessage): Outgoing {
    if (msg.type === "join") return this.join(conn, msg.playerId, msg.secret, msg.name);
    const member = this.memberOf(conn);
    if (!member) return this.error(conn, "Bitte zuerst dem Raum beitreten.");

    switch (msg.type) {
      case "start":
        return this.start(conn, member, msg);
      case "restart":
        return this.restart(conn, member);
      case "answer":
        return this.act(conn, { type: "answer", playerId: member.id, text: msg.text });
      case "startVoting":
        return this.act(conn, { type: "startVoting" });
      case "accuse":
        if (member.id !== this.hostId) return this.error(conn, "Nur der Host tippt den Verdächtigen an.");
        return this.act(conn, { type: "accuse", targetId: msg.targetId });
      case "vote":
        return this.act(conn, { type: "vote", playerId: member.id, targetId: msg.targetId });
    }
  }

  disconnect(conn: string): Outgoing {
    const member = this.memberOf(conn);
    this.connToPlayer.delete(conn);
    if (!member || member.connectionId !== conn) return [];

    if (this.game) {
      // Im Spiel bleibt der Platz reserviert, damit die Person wieder einsteigen kann.
      member.connectionId = null;
      if (this.hostId === member.id) this.reassignHost();
      return [];
    }
    this.members = this.members.filter((m) => m !== member);
    if (this.hostId === member.id) this.reassignHost();
    return this.lobbyOut();
  }

  // --- intern ---

  private join(conn: string, playerId: string, secret: string, rawName: string): Outgoing {
    if (!PLAYER_ID_PATTERN.test(playerId)) return this.error(conn, "Ungültige Spieler-ID.");
    if (!SECRET_PATTERN.test(secret)) return this.error(conn, "Ungültiges Geheimnis.");
    const known = this.connToPlayer.get(conn);
    if (known !== undefined && known !== playerId) {
      return this.error(conn, "Diese Verbindung ist schon beigetreten.");
    }

    const existing = this.members.find((m) => m.id === playerId);
    if (existing) {
      // Die Spieler-ID ist öffentlich (steht in jeder Lobby/Sicht); nur mit dem Secret darf man sie übernehmen.
      if (existing.secret !== secret) return this.error(conn, "Dieser Spieler gehört jemand anderem.");
      // Wiedereinstieg: neue Verbindung ersetzt die alte, Zustand bleibt erhalten.
      if (existing.connectionId && existing.connectionId !== conn) {
        this.connToPlayer.delete(existing.connectionId);
      }
      existing.connectionId = conn;
      this.connToPlayer.set(conn, existing.id);
      if (this.game) return [this.viewTo(existing)];
      return this.lobbyOut();
    }

    if (this.game) return this.error(conn, "Das Spiel läuft schon.");
    if (this.members.length >= MAX_PLAYERS) return this.error(conn, "Der Raum ist voll.");
    const name = sanitizeName(rawName);
    if (name === "") return this.error(conn, "Bitte einen Namen eingeben.");
    if (this.members.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
      return this.error(conn, "Dieser Name ist schon vergeben.");
    }
    this.members.push({ id: playerId, secret, name, connectionId: conn });
    this.connToPlayer.set(conn, playerId);
    if (!this.hostId) this.hostId = playerId;
    return this.lobbyOut();
  }

  private start(conn: string, member: Member, opts: Extract<ClientMessage, { type: "start" }>): Outgoing {
    const mode = opts.mode ?? "question";
    const categoryId = opts.categoryId;
    if (this.game) return this.error(conn, "Das Spiel läuft schon.");
    if (member.id !== this.hostId) return this.error(conn, "Nur der Host kann starten.");
    if (this.members.length < MIN_PLAYERS) {
      return this.error(conn, `Mindestens ${MIN_PLAYERS} Spieler nötig.`);
    }
    const category = getCategory(categoryId);
    if (!category) return this.error(conn, "Unbekannte Kategorie.");
    const players: Player[] = this.members.map((m) => ({ id: m.id, name: m.name }));
    try {
      this.game = createGame(players, pickPair(category, mode, this.rng), this.rng, {
        votingMode: opts.votingMode ?? "app",
        // Tipp nur im Wort-Modus; bei Fragen wüsste sonst jeder, wer anders gefragt wurde.
        hint: mode === "word" && opts.hint ? category.name : "",
      });
    } catch (e) {
      return this.error(conn, e instanceof Error ? e.message : "Start nicht möglich.");
    }
    return this.viewsOut();
  }

  private restart(conn: string, member: Member): Outgoing {
    if (!this.game) return this.error(conn, "Es läuft kein Spiel.");
    // Nach dem Ergebnis darf jeder neu starten; mittendrin nur der Host (Abbruch, falls
    // jemand für immer weg ist und die Runde sonst ewig auf ihn wartet).
    if (this.game.phase !== "result" && member.id !== this.hostId) {
      return this.error(conn, "Nur der Host kann das Spiel abbrechen.");
    }
    this.game = null;
    this.members = this.members.filter((m) => m.connectionId !== null);
    if (!this.members.some((m) => m.id === this.hostId)) this.reassignHost();
    return this.lobbyOut();
  }

  private act(conn: string, action: Parameters<typeof reduce>[1]): Outgoing {
    if (!this.game) return this.error(conn, "Das Spiel hat noch nicht begonnen.");
    const next = reduce(this.game, action);
    if (next === this.game) return []; // ungültig oder doppelt: still ignorieren
    this.game = next;
    return this.viewsOut();
  }

  private memberOf(conn: string): Member | undefined {
    const id = this.connToPlayer.get(conn);
    return id === undefined ? undefined : this.members.find((m) => m.id === id);
  }

  private reassignHost() {
    const next = this.members.find((m) => m.connectionId !== null) ?? this.members[0];
    this.hostId = next?.id ?? "";
  }

  private error(to: string, message: string): Outgoing {
    return [{ to, msg: { type: "error", message } }];
  }

  private lobbyOut(): Outgoing {
    const msg: ServerMessage = {
      type: "lobby",
      players: this.members.map((m) => ({ id: m.id, name: m.name })),
      hostId: this.hostId,
    };
    return this.members.flatMap((m) => (m.connectionId ? [{ to: m.connectionId, msg }] : []));
  }

  private viewTo(m: Member): { to: string; msg: ServerMessage } {
    return { to: m.connectionId!, msg: { type: "view", view: viewFor(this.game!, m.id) } };
  }

  private viewsOut(): Outgoing {
    return this.members.filter((m) => m.connectionId).map((m) => this.viewTo(m));
  }
}

/** PartyKit-Anbindung: ein Raum pro Raumcode. */
export default class ImposterServer implements Party.Server {
  private room = new ImposterRoom();

  constructor(readonly party: Party.Room) {}

  onMessage(message: string | ArrayBuffer, sender: Party.Connection) {
    const msg = parseClientMessage(message);
    if (!msg) {
      sender.send(JSON.stringify({ type: "error", message: "Ungültige Nachricht." } satisfies ServerMessage));
      return;
    }
    this.deliver(this.room.handle(sender.id, msg));
  }

  onClose(connection: Party.Connection) {
    this.deliver(this.room.disconnect(connection.id));
  }

  private deliver(out: Outgoing) {
    for (const { to, msg } of out) this.party.getConnection(to)?.send(JSON.stringify(msg));
  }
}
