import { writeShared } from "../client/shared-state";

export const VOICE_KEY = "nw_watch_voice";

export function rememberVoice(label: string): void {
  if (label !== "") writeShared(VOICE_KEY, label);
}
