/**
 * Mission links for teachers and parents (#118): `#mission=<id>` opens a
 * Mission at Step 1, and `&exam=1` turns exam mode on first. The fragment never
 * reaches a server, like `#c=` share links (ADR-0009).
 */
export interface MissionLink {
  readonly id: string;
  readonly exam: boolean;
}

const ID = /^[a-z0-9][a-z0-9-]*$/;

/** The Mission link in a URL fragment, or null if there isn't one. */
export function parseMissionLink(hash: string): MissionLink | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const id = params.get('mission');
  if (!id || !ID.test(id)) return null;
  return { id, exam: params.get('exam') === '1' };
}

/** The fragment for a Mission link. */
export function missionFragment(link: MissionLink): string {
  return `#mission=${encodeURIComponent(link.id)}${link.exam ? '&exam=1' : ''}`;
}

/** A full link to the Bench that opens the Mission. */
export function missionUrl(link: MissionLink, origin: string, base = '/'): string {
  return `${origin}${base}${missionFragment(link)}`;
}
