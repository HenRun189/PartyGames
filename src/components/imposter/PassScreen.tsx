import { Button, Card } from "@/components/ui";

/** Sichtschutz: zeigt nur den Namen, bis die nächste Person bewusst tippt. */
export function PassScreen({ nextName, onReady }: { nextName: string; onReady(): void }) {
  return (
    <Card className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <p className="text-neutral-500">Gib das Handy an</p>
      <p className="break-all text-3xl font-bold">{nextName}</p>
      <Button onClick={onReady}>Ich bin {nextName}</Button>
    </Card>
  );
}
