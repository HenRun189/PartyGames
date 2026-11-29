import type * as Party from "partykit/server";
import { sanitizeName } from "../src/games/imposter/engine";
import { games, type AnyGameModule } from "../src/games/registry";
import type { Player } from "../src/games/types";
import {
  PLAYER_ID_PATTERN,
  SECRET_PATTERN,
  parseClientMessage,
  type ClientMessage,
  type ServerMessage,
} from "../src/lib/protocol";

export type Outgoing = Array<{ to: string; msg: ServerMessage }>;

type Member = { id: string; secret: string; name: string; connectionId: string | null };

/** Größte Raumgröße über alle Spiele; die Spielerzahl des gewählten Spiels prüft `start`. */
export const ROOM_MAX_PLAYERS = 10;

const DEFAULT_GAME_ID = "imposter";

/**
 * Raumlogik ohne Netzwerk: Mitglieder, Host, Wiedereinstieg und Zeit. Das Spiel selbst steckt im
 * gewählten `GameModule`. Nimmt Nachrichten pro Verbindung entgegen und liefert zurück, wer welche
 * Nachricht bekommt. Der PartyKit-Server unten verdrahtet das nur mit WebSockets und Alarm.
 */
export class GameRoom {
  private members: Member[] = [];
  private connToPlayer = new Map<string, string>();
  private hostId = "";
  private gameId = DEFAULT_GAME_ID;
  private options: unknown;
  private game: unknown = null;
  private running = false;

  constructor(
    private rng: () => number = Math.random,
    private clock: () => number = () => Date.now(),
  ) {
    this.options = this.freshOptions(DEFAULT_GAME_ID);
  }

  handle(conn: string, msg: ClientMessage): Outgoing {
    if (msg.type === "join") return this.join(conn, msg.playerId, msg.secret, msg.name);
    const member = this.memberOf(conn);
    if (!member) return this.error(conn, "Bitte zuerst dem Raum beitreten.");

    switch (msg.type) {
      case "selectGame":
        return this.selectGame(conn, member, msg.gameId, msg.options);
      case "start":
        return this.start(conn, member);
      case "restart":
        return this.restart(conn, member);
      case "action":
        return this.act(conn, member, msg.action);
    }
  }

  disconnect(conn: string): Outgoing {
    const member = this.memberOf(conn);
    this.connToPlayer.delete(conn);
    if (!member || member.connectionId !== conn) return [];

    if (this.running) {
      // Im Spiel bleibt der Platz reserviert, damit die Person wieder einsteigen kann.
      member.connectionId = null;
      if (this.hostId === member.id) {
        this.reassignHost();
        // Die Clients müssen den neuen Host erfahren (Host-Tasten), sonst hängt z. B. die Abstimmung "in echt".
        return this.viewsOut();
      }
      return [];
    }
    this.members = this.members.filter((m) => m !== member);
    if (this.hostId === member.id) this.reassignHost();
    return this.lobbyOut();
  }

  /** Zeitpunkt (Serveruhr, ms), zu dem der Raum `timeUp()` aufrufen muss, oder `null`. */
  nextDeadline(): number | null {
    return this.running ? (this.module().deadline?.(this.game) ?? null) : null;
  }

  /** Schaltet den Zustand weiter, wenn die Frist erreicht ist (vom PartyKit-Alarm aufgerufen). */
  timeUp(): Outgoing {
    if (!this.running) return [];
    const mod = this.module();
    let changed = false;
    // Eine Frist kann die nächste auslösen (Countdown -> Spiel), daher in einer Schleife.
    for (let i = 0; i < 20; i++) {
      const due = mod.deadline?.(this.game);
      if (due == null || due > this.clock()) break;
      const next = mod.reduce(this.game, { type: "timeUp" }, null, this.clock());
      if (next === this.game) break;
      this.game = next;
      changed = true;
    }
    return changed ? this.viewsOut() : [];
  }

  // --- intern ---

  private freshOptions(gameId: string): unknown {
    const mod = games[gameId];
    return mod.randomOptions ? mod.randomOptions(this.rng) : mod.defaultOptions;
  }

  private module(): AnyGameModule {
    return games[this.gameId];
  }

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
      if (this.running) return [this.viewTo(existing)];
      return this.lobbyOut();
    }

    if (this.running) return this.error(conn, "Das Spiel läuft schon.");
    if (this.members.length >= ROOM_MAX_PLAYERS) return this.error(conn, "Der Raum ist voll.");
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

  private selectGame(conn: string, member: Member, gameId: string, rawOptions: unknown): Outgoing {
    if (this.running) return this.error(conn, "Das Spiel läuft schon.");
    if (member.id !== this.hostId) return this.error(conn, "Nur der Host wählt das Spiel.");
    if (!Object.hasOwn(games, gameId)) return this.error(conn, "Unbekanntes Spiel.");
    // Ohne Angabe (Spielwechsel in der Lobby) gibt es frische Einstellungen, z. B. 5 zufällige Kategorien.
    const options = rawOptions === undefined ? this.freshOptions(gameId) : games[gameId].parseOptions(rawOptions);
    if (options === null) return this.error(conn, "Ungültige Einstellungen.");
    this.gameId = gameId;
    this.options = options;
    return this.lobbyOut();
  }

  private start(conn: string, member: Member): Outgoing {
    if (this.running) return this.error(conn, "Das Spiel läuft schon.");
    if (member.id !== this.hostId) return this.error(conn, "Nur der Host kann starten.");
    const mod = this.module();
    if (this.members.length < mod.minPlayers) {
      return this.error(conn, `Mindestens ${mod.minPlayers} Spieler nötig.`);
    }
    if (this.members.length > mod.maxPlayers) {
      return this.error(conn, `Höchstens ${mod.maxPlayers} Spieler möglich.`);
    }
    try {
      this.game = mod.create(this.publicPlayers(), this.options, this.rng, this.clock());
    } catch (e) {
      return this.error(conn, e instanceof Error ? e.message : "Start nicht möglich.");
    }
    this.running = true;
    return this.viewsOut();
  }

  private restart(conn: string, member: Member): Outgoing {
    if (!this.running) return this.error(conn, "Es läuft kein Spiel.");
    // Nach dem Ende darf jeder neu starten; mittendrin nur der Host (Abbruch, falls
    // jemand für immer weg ist und die Runde sonst ewig auf ihn wartet).
    if (!this.module().isFinished(this.game) && member.id !== this.hostId) {
      return this.error(conn, "Nur der Host kann das Spiel abbrechen.");
    }
    this.running = false;
    this.game = null;
    this.members = this.members.filter((m) => m.connectionId !== null);
    if (!this.members.some((m) => m.id === this.hostId)) this.reassignHost();
    return this.lobbyOut();
  }

  private act(conn: string, member: Member, rawAction: unknown): Outgoing {
    if (!this.running) return this.error(conn, "Das Spiel hat noch nicht begonnen.");
    const mod = this.module();
    const action = mod.parseAction(rawAction);
    if (action === null) return []; // ungültig: still ignorieren
    if (mod.hostActions?.includes(action.type) && member.id !== this.hostId) {
      return this.error(conn, "Das darf nur der Host.");
    }
    const next = mod.reduce(this.game, action, member.id, this.clock());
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

  private publicPlayers(): Player[] {
    return this.members.map((m) => ({ id: m.id, name: m.name }));
  }

  private lobbyOut(): Outgoing {
    const msg: ServerMessage = {
      type: "lobby",
      players: this.publicPlayers(),
      hostId: this.hostId,
      gameId: this.gameId,
      options: this.options,
    };
    return this.members.flatMap((m) => (m.connectionId ? [{ to: m.connectionId, msg }] : []));
  }

  private viewTo(m: Member): { to: string; msg: ServerMessage } {
    const now = this.clock();
    const mod = this.module();
    return {
      to: m.connectionId!,
      msg: {
        type: "view",
        gameId: this.gameId,
        view: mod.viewFor(this.game, m.id, now),
        deadline: mod.deadline?.(this.game) ?? null,
        now,
        players: this.publicPlayers(),
        hostId: this.hostId,
      },
    };
  }

  private viewsOut(): Outgoing {
    return this.members.filter((m) => m.connectionId).map((m) => this.viewTo(m));
  }
}

/** PartyKit-Anbindung: ein Raum pro Raumcode; der Alarm löst Zeitablauf-Übergänge aus. */
export default class GameServer implements Party.Server {
  private room = new GameRoom();

  constructor(readonly party: Party.Room) {}

  async onMessage(message: string | ArrayBuffer, sender: Party.Connection) {
    const msg = parseClientMessage(message);
    if (!msg) {
      sender.send(JSON.stringify({ type: "error", message: "Ungültige Nachricht." } satisfies ServerMessage));
      return;
    }
    this.deliver(this.room.handle(sender.id, msg));
    await this.schedule();
  }

  async onClose(connection: Party.Connection) {
    this.deliver(this.room.disconnect(connection.id));
    await this.schedule();
  }

  async onAlarm() {
    this.deliver(this.room.timeUp());
    await this.schedule();
  }

  private async schedule() {
    const next = this.room.nextDeadline();
    if (next === null) await this.party.storage.deleteAlarm();
    else await this.party.storage.setAlarm(next);
  }

  private deliver(out: Outgoing) {
    for (const { to, msg } of out) this.party.getConnection(to)?.send(JSON.stringify(msg));
  }
}
