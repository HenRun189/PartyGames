import Link from "next/link";
import { Card, Page } from "@/components/ui";

const upcoming = ["Stirnraten", "Tabu", "4 gewinnt", "Activity", "Kniffel", "Schach"];

const linkClass =
  "flex min-h-12 items-center justify-center rounded-xl px-4 py-3 text-center font-semibold transition active:scale-[0.98]";

export default function Home() {
  return (
    <Page>
      <header className="pt-4 text-center">
        <h1 className="text-4xl font-extrabold">PartyGames</h1>
        <p className="mt-2 text-neutral-500">Kostenlose Party-Spiele. Ohne Anmeldung, direkt im Browser.</p>
      </header>

      <Card className="flex flex-col gap-3">
        <div>
          <h2 className="text-2xl font-bold">Imposter</h2>
          <p className="text-neutral-500">
            Alle bekommen dieselbe Frage – bis auf einen. Wer fliegt auf? 3–10 Spieler.
          </p>
        </div>
        <Link
          href="/imposter/local"
          className={`${linkClass} bg-violet-600 text-white hover:bg-violet-500`}
        >
          Auf einem Handy
        </Link>
        <Link
          href="/imposter/online"
          className={`${linkClass} bg-neutral-200 text-neutral-900 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700`}
        >
          Online
        </Link>
      </Card>

      <Card>
        <h2 className="font-semibold">Bald</h2>
        <p className="mt-1 text-neutral-500">{upcoming.join(" · ")} …</p>
      </Card>
    </Page>
  );
}
