import type { LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The audio modules' library headers and classes (#287): `ESP_I2S.h` (the
 * ESP32 Arduino core's I2S library, `I2SClass`), `SD.h` (the `SD` object)
 * and `Adafruit_VS1053.h` (`Adafruit_VS1053_FilePlayer`), with the real
 * libraries' method names and constants. The board side is
 * `src/sim/audio-module-libraries.ts`.
 */

const sig = (
  args: MethodSignature['args'],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => ({ args, returns, ...(min !== undefined && { min }) });

/** The ESP32 core's constants: modes, bit widths and slot modes. */
export const I2S_CONSTANTS = {
  I2S_MODE_STD: 0,
  I2S_MODE_TDM: 1,
  I2S_MODE_PDM_TX: 2,
  I2S_MODE_PDM_RX: 3,
  I2S_DATA_BIT_WIDTH_8BIT: 8,
  I2S_DATA_BIT_WIDTH_16BIT: 16,
  I2S_DATA_BIT_WIDTH_24BIT: 24,
  I2S_DATA_BIT_WIDTH_32BIT: 32,
  I2S_SLOT_MODE_MONO: 1,
  I2S_SLOT_MODE_STEREO: 2,
} as const;

export const VS1053_CONSTANTS = {
  VS1053_FILEPLAYER_TIMER0_INT: 255,
  VS1053_FILEPLAYER_PIN_INT: 5,
  VS1053_REG_MODE: 0x00,
  VS1053_REG_STATUS: 0x01,
  VS1053_REG_BASS: 0x02,
  VS1053_REG_CLOCKF: 0x03,
  VS1053_REG_DECODETIME: 0x04,
  VS1053_REG_AUDATA: 0x05,
  VS1053_REG_WRAM: 0x06,
  VS1053_REG_WRAMADDR: 0x07,
  VS1053_REG_HDAT0: 0x08,
  VS1053_REG_HDAT1: 0x09,
  VS1053_REG_VOLUME: 0x0b,
  VS1053_MODE_SM_RESET: 0x0004,
  VS1053_MODE_SM_CANCEL: 0x0008,
  VS1053_MODE_SM_TESTS: 0x0020,
  VS1053_MODE_SM_SDINEW: 0x0800,
} as const;

const ints = (table: Readonly<Record<string, number>>) =>
  Object.fromEntries(
    Object.entries(table).map(([name, value]) => [name, { value, type: 'int' as const }]),
  );

export const AUDIO_MODULE_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  ESP_I2S: { constants: ints(I2S_CONSTANTS) },
  // `SD` and `SDClass` are #248's (clock-gps-rfid-classes.ts).
  Adafruit_VS1053: { includes: ['SPI', 'SD'], constants: ints(VS1053_CONSTANTS) },
};

export const AUDIO_MODULE_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** An I2S port (ESP_I2S): `I2SClass i2s;`. */
  I2SClass: {
    header: 'ESP_I2S',
    methods: {
      setPins: sig(['int', 'int', 'int', 'int', 'int'], 'void', 2),
      begin: sig(['int', 'ulong', 'int', 'int', 'int'], 'bool', 3),
      end: sig([]),
      write: [sig(['byte'], 'ulong'), sig(['array', 'ulong'], 'ulong')],
      availableForWrite: sig([], 'int'),
      available: sig([], 'int'),
      read: sig([], 'int'),
      readBytes: sig(['array', 'ulong'], 'ulong'),
    },
  },
  /**
   * A VS1053 MP3 decoder with its microSD card (Adafruit_VS1053):
   * `Adafruit_VS1053_FilePlayer player(RESET, CS, DCS, DREQ, CARDCS);`.
   */
  Adafruit_VS1053_FilePlayer: {
    header: 'Adafruit_VS1053',
    ctor: [sig(['int', 'int', 'int', 'int', 'int']), sig(['int', 'int', 'int', 'int'])],
    methods: {
      begin: sig([], 'bool'),
      reset: sig([]),
      softReset: sig([]),
      setVolume: sig(['byte', 'byte']),
      playFullFile: sig(['String'], 'bool'),
      startPlayingFile: sig(['String'], 'bool'),
      stopPlaying: sig([]),
      pausePlaying: sig(['bool']),
      paused: sig([], 'bool'),
      stopped: sig([], 'bool'),
      sineTest: sig(['byte', 'uint']),
      sciRead: sig(['byte'], 'uint'),
      sciWrite: sig(['byte', 'uint']),
      decodeTime: sig([], 'uint'),
      readyForData: sig([], 'bool'),
      useInterrupt: sig(['byte'], 'bool'),
    },
    properties: { playingMusic: 'bool' },
  },
};
