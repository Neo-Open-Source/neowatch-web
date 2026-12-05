import { readShared, removeShared, writeShared } from "./client/shared-state";

export const TOS_ACCEPTED_KEY = "nw-tos-accepted";
export const TOS_DECLINED_KEY = "nw-tos-declined";
export const TOS_VERSION = "7";

export function isTosAccepted(): boolean {
  return readShared(TOS_ACCEPTED_KEY) === TOS_VERSION;
}

export function hasSeenTosPrompt(): boolean {
  return isTosAccepted() || readShared(TOS_DECLINED_KEY) === TOS_VERSION;
}

export function acceptTos(): void {
  writeShared(TOS_ACCEPTED_KEY, TOS_VERSION);
  removeShared(TOS_DECLINED_KEY);
}

export function declineTos(): void {
  writeShared(TOS_DECLINED_KEY, TOS_VERSION);
}
