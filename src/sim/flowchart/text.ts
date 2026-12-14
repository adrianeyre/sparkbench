/** Block text longer than this is shortened with an ellipsis (#189). */
export const MAX_BLOCK_TEXT = 60;

export function shorten(text: string): string {
  return text.length <= MAX_BLOCK_TEXT ? text : `${text.slice(0, MAX_BLOCK_TEXT - 1).trimEnd()}…`;
}
