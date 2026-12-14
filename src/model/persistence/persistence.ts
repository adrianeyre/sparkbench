/**
 * The public API of the save format. The UI imports this module lazily
 * (`import('…/persistence')`) so the validation library stays out of the
 * initial bundle and lands in its own `persistence` chunk.
 */
export { circuitToJson, exportFileName, readCircuitFile, type FileLike } from './file';
export { LIMITS } from './limits';
export {
  CURRENT_VERSION,
  createMigrationRegistry,
  type Migration,
  type MigrationRegistry,
} from './migrations';
export type { LoadError, LoadErrorCode, Result } from './result';
export {
  deserialise,
  parseSavedCircuit,
  SAVE_FORMAT,
  serialise,
  type SavedCircuit,
} from './serialise';
export {
  buildShareLink,
  decodeSharePayload,
  encodeSharePayload,
  SHARE_ORIGIN,
  SHARE_PREFIX,
  sharePayloadFromHash,
  type ShareLink,
} from './share';
