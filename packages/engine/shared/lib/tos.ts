import { termsUpdatedAt } from "../data/terms";
import { readShared, removeShared, writeShared } from "./client/shared-state";

export const TOS_ACCEPTED_KEY = "nw-tos-accepted";
export const TOS_DECLINED_KEY = "nw-tos-declined";
export const TOS_VERSION = termsUpdatedAt;

export function acceptedTosVersion(): string | null {
  const value = readShared(TOS_ACCEPTED_KEY);
  return value !== null && value !== "" ? value : null;
}

export function isTosAccepted(): boolean {
  return acceptedTosVersion() === TOS_VERSION;
}

export function outdatedTosVersion(): string | null {
  const accepted = acceptedTosVersion();
  return accepted !== null && accepted !== TOS_VERSION ? accepted : null;
}

export function dropOutdatedTos(): string | null {
  const outdated = outdatedTosVersion();
  if (outdated !== null) removeShared(TOS_ACCEPTED_KEY);
  return outdated;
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
