import Link from "next/link";
import { Card, Page } from "@/components/ui";
import { games } from "@/games/registry";

const upcoming = ["Tabu", "4 gewinnt", "Activity", "Kniffel", "Schach"];

const linkClass =
  "flex min-h-12 items-center justify-center rounded-2xl px-4 py-3 text-center font-extrabold shadow-[0_4px_0_0_rgb(0_0_0/0.35)] transition active:translate-y-1 active:shadow-none";

export default function Home() {
  return (
    <Page>
      <header className="pt-4 text-center">
        <h1 className="-rotate-2 text-6xl font-extrabold leading-[0.95] text-violet-500 [text-shadow:0_4px_0_#e6286e]">
          Party
          <br />
          Games
        </h1>
        <p className="mt-5 text-lg text-neutral-300">Kostenlose Party-Spiele. Ohne Anmeldung, direkt im Browser.</p>
      </header>

      {Object.values(games).map((g) => (
        <Card key={g.id} className="flex flex-col gap-3">
          <div>
            <h2 className="text-2xl font-bold">{g.name}</h2>
            <p className="text-neutral-300">
              {g.description} {g.minPlayers}–{g.maxPlayers} Spieler.
            </p>
          </div>
          <Link
            href={`/${g.id}/local`}
            className={`${linkClass} bg-violet-600 text-white hover:bg-violet-500`}
          >
            Auf einem Handy
          </Link>
        </Card>
      ))}

      <Card className="flex flex-col gap-3">
        <div>
          <h2 className="text-2xl font-bold">Online mit Freunden</h2>
          <p className="text-neutral-300">
            Raum erstellen, Code teilen, Spiel in der Lobby wählen – jeder spielt am eigenen Handy.
          </p>
        </div>
        <Link
          href="/online"
          className={`${linkClass} bg-neutral-800 text-neutral-100 hover:bg-neutral-700`}
        >
          Online
        </Link>
      </Card>

      <Card>
        <h2 className="font-semibold">Bald</h2>
        <p className="mt-1 text-neutral-300">{upcoming.join(" · ")} …</p>
      </Card>
    </Page>
  );
}
