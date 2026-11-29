import { RoomClient } from "./RoomClient";

// Statischer Export: eine vorgebaute Seite für alle Raumcodes (nginx leitet jeden Code darauf um).
export function generateStaticParams() {
  return [{ code: "raum" }];
}

export default function OnlineRoomPage() {
  return <RoomClient />;
}
