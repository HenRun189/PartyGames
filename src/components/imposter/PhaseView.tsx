"use client";

import { useState } from "react";
import { Button, Card, inputClass } from "@/components/ui";
import type { Player } from "@/games/imposter/types";
import type { PlayerView } from "@/games/imposter/view";

type Props = {
  view: PlayerView;
  me: Player;
  onAnswer(text: string): void;
  onVote(targetId: string): void;
  /** Abstimmung "in echt": der Verdächtige, auf den die Gruppe zeigt. */
  onAccuse?(targetId: string): void;
  /** In echt dürfen nicht alle antippen (online nur der Host). Standard: ja. */
  canAccuse?: boolean;
  onStartVoting(): void;
  onRestart?(): void;
};

export function PhaseView({
  view,
  me,
  onAnswer,
  onVote,
  onAccuse,
  canAccuse = true,
  onStartVoting,
  onRestart,
}: Props) {
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? "?";
  const [text, setText] = useState("");

  if (view.phase === "answering") {
    if (view.answeredIds.includes(me.id)) {
      return (
        <Card className="text-center">
          <p className="text-lg font-semibold">Antwort gesendet ✓</p>
          <p className="mt-2 text-neutral-500">
            {view.answeredIds.length} von {view.players.length} haben geantwortet.
          </p>
        </Card>
      );
    }
    const word = view.mode === "word";
    const imposterInWordMode = word && view.myQuestion === "";
    return (
      <div className="flex flex-col gap-4">
        <Card>
          <p className="text-sm text-neutral-500">{word ? "Dein Wort" : "Deine Frage"}</p>
          {imposterInWordMode ? (
            <p className="mt-1 text-2xl font-bold text-red-600">Du bist der Imposter!</p>
          ) : (
            <p className="mt-1 break-words text-2xl font-bold">{view.myQuestion}</p>
          )}
          {imposterInWordMode && view.myHint && (
            <p className="mt-2">
              Tipp: Das Wort gehört zur Kategorie <b className="break-words">{view.myHint}</b>.
            </p>
          )}
          {word && (
            <p className="mt-2 text-sm text-neutral-500">
              Schreibe ein Hinweiswort, das zum Wort passt
              {imposterInWordMode ? " – rate, worum es geht, ohne aufzufallen" : ""}.
            </p>
          )}
        </Card>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim() === "") return;
            onAnswer(text);
            setText("");
          }}
        >
          <input
            className={inputClass}
            value={text}
            maxLength={200}
            onChange={(e) => setText(e.target.value)}
            placeholder={word ? "Hinweiswort" : "Deine Antwort"}
            autoFocus
          />
          <Button type="submit" disabled={text.trim() === ""}>
            Antwort abschicken
          </Button>
        </form>
      </div>
    );
  }

  if (view.phase === "reveal") {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Alle Antworten</h2>
        <Card className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
          {view.players.map((p) => (
            <div key={p.id} className="flex justify-between gap-4 py-2">
              <span className="break-all font-semibold">{p.name}</span>
              <span className="break-words text-right">{view.answers && Object.hasOwn(view.answers, p.id) ? view.answers[p.id] : ""}</span>
            </div>
          ))}
        </Card>
        <p className="text-center text-neutral-500">
          Diskutiert: Wer hat eine andere Frage bekommen?
        </p>
        <Button onClick={onStartVoting}>Abstimmen</Button>
      </div>
    );
  }

  if (view.phase === "voting" && view.votingMode === "real") {
    if (!canAccuse || !onAccuse) {
      return (
        <Card className="text-center">
          <p className="text-lg font-semibold">Zeigt gleichzeitig auf euren Verdächtigen!</p>
          <p className="mt-2 text-neutral-500">Der Host tippt danach den Namen an.</p>
        </Card>
      );
    }
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Zeigt gleichzeitig auf den Verdächtigen!</h2>
        <p className="text-neutral-500">Tippt dann den Namen an, auf den die Mehrheit zeigt.</p>
        {view.players.map((p) => (
          <Button key={p.id} variant="secondary" onClick={() => onAccuse(p.id)}>
            <span className="break-all">{p.name}</span>
          </Button>
        ))}
      </div>
    );
  }

  if (view.phase === "voting") {
    if (view.votedIds.includes(me.id)) {
      return (
        <Card className="text-center">
          <p className="text-lg font-semibold">Stimme abgegeben ✓</p>
          <p className="mt-2 text-neutral-500">
            {view.votedIds.length} von {view.players.length} haben abgestimmt.
          </p>
        </Card>
      );
    }
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Wer ist der Imposter?</h2>
        {view.players
          .filter((p) => p.id !== me.id)
          .map((p) => (
            <Button key={p.id} variant="secondary" onClick={() => onVote(p.id)}>
              <span className="break-all">{p.name}</span>
            </Button>
          ))}
      </div>
    );
  }

  const r = view.result;
  if (!r) return null;
  const counts = new Map<string, number>();
  for (const t of Object.values(r.votes)) counts.set(t, (counts.get(t) ?? 0) + 1);
  return (
    <div className="flex flex-col gap-4">
      <Card className="text-center">
        <p className="text-2xl font-bold">
          {r.winner === "group" ? "Die Gruppe gewinnt! 🎉" : "Der Imposter gewinnt! 😈"}
        </p>
        <p className="mt-2">
          Der Imposter war <span className="break-all font-bold">{name(r.imposterId)}</span>.
        </p>
      </Card>
      <Card>
        {r.pair.imposter === "" ? (
          <p>
            Das Wort war: <b className="break-words">{r.pair.main}</b>
          </p>
        ) : (
          <>
            <p className="text-sm text-neutral-500">Frage der Gruppe</p>
            <p className="break-words font-semibold">{r.pair.main}</p>
            <p className="mt-3 text-sm text-neutral-500">Frage des Imposters</p>
            <p className="break-words font-semibold">{r.pair.imposter}</p>
          </>
        )}
      </Card>
      {view.votingMode === "real" ? (
        <Card>
          <p>
            Ihr habt <b className="break-all">{r.accusedId ? name(r.accusedId) : "?"}</b> verdächtigt.
          </p>
        </Card>
      ) : (
      <Card>
        <p className="mb-2 text-sm text-neutral-500">Stimmen</p>
        {view.players.map((p) => (
          <div key={p.id} className="flex justify-between gap-4 py-1">
            <span className="break-all">{p.name}</span>
            <span>
              {counts.get(p.id) ?? 0} · wählte{" "}
              {Object.hasOwn(r.votes, p.id) ? name(r.votes[p.id]) : "–"}
            </span>
          </div>
        ))}
      </Card>
      )}
      {onRestart && <Button onClick={onRestart}>Nochmal spielen</Button>}
    </div>
  );
}
