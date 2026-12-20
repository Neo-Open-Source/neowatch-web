import { detail } from "./detail";

export const statusLabels: Record<string, string> = {
  ongoing: detail.ongoing,
  released: detail.released,
  anons: detail.anons,
};

export function statusLabel(status: string): string {
  return statusLabels[status] ?? status;
}
