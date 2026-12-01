"use client";

import { MindMatchBoard } from "@/components/mindmatch/Board";
import type { RoomGameProps } from "@/components/games";
import type { View } from "@/games/mindmatch/types";

export function MindMatchOnlineView({ room, me, send, onRestart }: RoomGameProps) {
  return <MindMatchBoard view={room.view as View} meId={me.id} send={send} onRestart={onRestart} />;
}
