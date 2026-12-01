"use client";

import { BetBuddyBoard } from "@/components/betbuddy/Board";
import type { RoomGameProps } from "@/components/games";
import type { View } from "@/games/betbuddy/types";

export function BetBuddyOnlineView({ room, me, send, onRestart }: RoomGameProps) {
  return <BetBuddyBoard view={room.view as View} meId={me.id} send={send} onRestart={onRestart} />;
}
