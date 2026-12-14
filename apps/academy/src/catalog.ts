import type { MasalManifest } from '@masal/game-sdk';

export interface CandidateGame {
  id: string;
  name: string;
  topic: string;
  status: string;
}
export interface Subject {
  id: string;
  name: string;
  candidates: CandidateGame[];
  games: MasalManifest[];
}
export interface Catalog {
  subjects: Subject[];
}

export async function loadCatalog(): Promise<Catalog> {
  const res = await fetch(`${import.meta.env.BASE_URL}catalog.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Katalog yüklenemedi (${res.status})`);
  return (await res.json()) as Catalog;
}
