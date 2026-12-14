/**
 * Component and Board definitions as data (ADR-0005).
 *
 * The electrical side: Pins, Settings, ratings, the electrical model built from
 * the closed primitive set, and a Board's Holes and internal connection groups.
 * The physical side (#21): where each Pin sits on the 2.54 mm grid, the Board's
 * Hole positions, and a geometry recipe the scene builds the 3D model from.
 */

/** Breadboard pitch: 0.1 inch. */
export const PITCH_MM = 2.54;

/** The closed set of solver primitives (ADR-0005). Adding one is an engine change. */
export const PRIMITIVE_KINDS = [
  'resistor',
  'capacitor',
  'inductor',
  'voltageSource',
  'currentSource',
  'diode',
  'bjt',
  'mosfet',
  'switch',
  'digitalBlock',
  /** An N-channel JFET (#271), lowered to the MOSFET's square law with gate junctions. */
  'jfet',
] as const;

export type PrimitiveKind = (typeof PRIMITIVE_KINDS)[number];

/**
 * A primitive parameter: a constant, or a value computed from the Component's
 * Settings. Kept as data so definitions stay serialisable and checkable.
 */
export type Param =
  | number
  | { readonly setting: string }
  | { readonly product: readonly Param[] }
  /** a + b + …, e.g. a potentiometer track plus its end resistance (#319). */
  | { readonly sum: readonly Param[] }
  /** 1 − x, for a potentiometer wiper. */
  | { readonly complement: Param }
  /** a ÷ b, e.g. a lamp's resistance V² ÷ P from its wattage (ADR-0069). */
  | { readonly quotient: readonly [Param, Param] }
  /** Picks a value by an enum Setting, e.g. LED forward voltage by colour. */
  | { readonly lookup: string; readonly table: Readonly<Record<string, number>> }
  /** A boolean Setting as 1 (true) or 0 (false). */
  | { readonly flag: string }
  /** 1 / x, e.g. a lamp's resistance V² / P. */
  | { readonly inverse: Param }
  /** `then` when the number Setting is at least `atLeast`, otherwise `else`. */
  | {
      readonly ifAtLeast: { readonly setting: string; readonly atLeast: number };
      readonly then: Param;
      readonly else: Param;
    };

/**
 * A terminal of a primitive: a Pin id, or an internal node of the Component
 * written `#name` (e.g. the wiper junction of a potentiometer).
 */
export type Terminal = string;

interface PrimitiveBase {
  /** Unique within the Component definition. */
  readonly id: string;
}

export interface ResistorPrimitive extends PrimitiveBase {
  readonly kind: 'resistor';
  readonly terminals: readonly [Terminal, Terminal];
  readonly resistance: Param;
  /**
   * When set, the resistance follows a numeric Stimulus during a Run instead
   * (e.g. an LDR's light level); `resistance` is unused.
   */
  readonly response?: StimulusResponse;
  /** The resistor warms with the power in it, as a heating element or lamp filament does (ADR-0069). */
  readonly heat?: HeatDefinition;
}

/**
 * How a resistor warms (ADR-0069): one lumped temperature, from room
 * temperature, that settles at `ratedTemperature` °C with `ratedPower` W in
 * it (higher or lower in proportion to the power) and follows a change with
 * the time constant `timeConstant` s.
 */
export interface HeatDefinition {
  /**
   * 'element': a heating element, which a thermostat in series with it senses.
   * 'filament': a lamp's, which only glows. 'ntc': an inrush-limiting
   * thermistor (#274), whose resistance falls as it warms (see `beta`).
   */
  readonly kind: 'element' | 'filament' | 'ntc';
  /**
   * An 'ntc' resistor's beta (K): its resistance is the resistor's `resistance`
   * at 25 °C times e^(beta · (1/T − 1/298.15 K)) at its own temperature T.
   */
  readonly beta?: Param;
  readonly ratedPower: Param;
  readonly ratedTemperature: Param;
  readonly timeConstant: Param;
  /**
   * A tungsten filament's resistance cold, at room temperature, in ohms (#273).
   * The resistor's `resistance` is then its value hot, at `ratedTemperature`,
   * and during a Run it moves between the two with the temperature, so a cold
   * lamp draws a surge of current when it is switched on.
   */
  readonly coldResistance?: Param;
  /**
   * A lamp filament's resistance when cold, as a fraction of its resistance
   * hot (#291): tungsten's is about a twelfth, so a lamp draws a big inrush
   * current for the moment it takes to warm up. The resistance follows the
   * temperature from this up to the whole resistance (see `FILAMENT_HOT_RISE`).
   * Used by the lamp holder's bulb types; `coldResistance` is the same idea in ohms.
   */
  readonly coldRatio?: Param;
}

/** How a resistance depends on a numeric Stimulus (ADR-0022). */
export type ResponseCurve =
  /**
   * A light-dependent resistor: R = r0 · (x / x0)^−gamma, clamped to
   * [min, max] (a straight line on log–log axes, as on LDR datasheets).
   */
  | {
      readonly type: 'power';
      readonly r0: number;
      readonly x0: number;
      readonly gamma: number;
      readonly min: number;
      readonly max: number;
    }
  /** An NTC thermistor's beta model: R = r25 · e^(beta · (1/T − 1/298.15 K)), x in °C. */
  | { readonly type: 'beta'; readonly r25: number; readonly beta: number }
  /**
   * A potentiometer track moved by a Stimulus (#242: a joystick's axes):
   * R = r0 + slope · x, clamped to [min, max].
   */
  | {
      readonly type: 'linear';
      readonly r0: number;
      readonly slope: number;
      readonly min: number;
      readonly max: number;
    }
  /**
   * A strain gauge (#240): R = r0 · (1 + slope · x), never below 1 mΩ. A load
   * cell's bridge arms stretch (slope > 0) or squash (slope < 0) with the weight.
   */
  | { readonly type: 'strain'; readonly r0: number; readonly slope: number }
  /**
   * A measured curve (#239: the GP2Y0A21's output): R straight between
   * points (x, R) in order of x, held at the end values outside them.
   */
  | { readonly type: 'table'; readonly points: readonly (readonly [number, number])[] };

export interface StimulusResponse {
  readonly stimulus: string;
  readonly curve: ResponseCurve;
}

export interface CapacitorPrimitive extends PrimitiveBase {
  readonly kind: 'capacitor';
  readonly terminals: readonly [Terminal, Terminal];
  readonly capacitance: Param;
  /**
   * Start a Run charged to the DC operating point rather than discharged:
   * for capacitors inside an IC's model, which the user never sees charge.
   */
  readonly startsAtOperatingPoint?: boolean;
  /**
   * A reverse-biased junction (a varactor diode, #273): the capacitance is
   * `capacitance` (CJO) at 0 V and falls as CJO / (1 + Vr / `potential`)^`grading`
   * with the reverse voltage Vr across the terminals [anode, cathode], as
   * SPICE's diode junction capacitance (FC = 0.5) does.
   */
  readonly junction?: { readonly potential: Param; readonly grading: Param };
}

export interface VoltageSourcePrimitive extends PrimitiveBase {
  readonly kind: 'voltageSource';
  /** [positive, negative] */
  readonly terminals: readonly [Terminal, Terminal];
  readonly voltage: Param;
  readonly seriesResistance?: Param;
  /** A time-varying source: the function generator's waveform, from its Settings. */
  readonly waveform?: {
    /** An enum Setting: 'square', 'sine' or 'triangle'. */
    readonly shapeSetting: string;
    readonly frequency: Param;
    readonly amplitude: Param;
    readonly offset: Param;
    /** Fraction of a period a square wave is high (0–1). */
    readonly duty?: Param;
  };
  /** A sine added to `voltage` during a transient Run (e.g. a function generator). */
  readonly sine?: VoltageSourceSine;
}

export interface VoltageSourceSine {
  /** Peak voltage of the sine added to `voltage` (V). */
  readonly amplitude: Param;
  /** Hz. */
  readonly frequency: Param;
}

export interface CurrentSourcePrimitive extends PrimitiveBase {
  readonly kind: 'currentSource';
  /** Current flows from the first terminal, through the source, to the second (SPICE convention). */
  readonly terminals: readonly [Terminal, Terminal];
  /** The fixed part of the current (A). */
  readonly current: Param;
  /**
   * Makes the source voltage-controlled (a transconductance): it adds
   * `gain × (V(control[0]) − V(control[1]))` amps. The building block of IC
   * macro-models such as the op-amp and comparator (ADR-0005).
   */
  readonly control?: { readonly terminals: readonly [Terminal, Terminal]; readonly gain: Param };
  /**
   * The current scales with a numeric Stimulus: `current × x / reference`, as a
   * solar panel's current follows the sunlight (ADR-0069).
   */
  readonly scaleBy?: { readonly stimulus: string; readonly reference: number };
  /**
   * The DC side of a converter (an inverter, ADR-0069): the current is whatever
   * keeps the power in balance with what the output source delivers.
   */
  readonly converter?: ConverterDefinition;
}

/**
 * A converter's power balance (ADR-0069). The input current source draws
 * (output power + `idlePower`) ÷ (`efficiency` × input voltage). The output
 * runs once the input reaches `startVoltage` and stops when it falls to
 * `stopVoltage`, then waits `retryAfter` s before trying again.
 */
export interface ConverterDefinition {
  /** The voltage source primitive that is the output. */
  readonly output: string;
  /** The switch primitive in series with the output that turns it on and off. */
  readonly enable: string;
  readonly efficiency: Param;
  readonly idlePower: Param;
  readonly startVoltage: Param;
  readonly stopVoltage: Param;
  readonly retryAfter: number;
  /**
   * A DC-DC converter module (#246): the output voltage it regulates to (its
   * trimmer Setting). With `regulates`, the solver moves the output source
   * after each accepted step to `min(setpoint, Vin − headroom)` for a buck
   * ('down', its dropout) or `max(setpoint, Vin − headroom)` for a boost
   * ('up', the input passing through its inductor and diode).
   */
  readonly setpoint?: Param;
  readonly regulates?: 'down' | 'up';
  readonly headroom?: Param;
}

export interface DiodePrimitive extends PrimitiveBase {
  readonly kind: 'diode';
  /** [anode, cathode] */
  readonly terminals: readonly [Terminal, Terminal];
  /** Saturation current (A). */
  readonly saturationCurrent: Param;
  /** Emission coefficient. */
  readonly emissionCoefficient: Param;
  /** Series resistance (Ω). */
  readonly seriesResistance: Param;
  /** Reverse breakdown voltage (V), e.g. a zener's voltage. Omitted: no breakdown. */
  readonly breakdownVoltage?: Param;
  /** Reverse current at the breakdown voltage (A). Defaults to 1 mA, as in SPICE. */
  readonly breakdownCurrent?: Param;
}

/** A bipolar junction transistor (Ebers–Moll transport model, as SPICE's Gummel–Poon with its defaults). */
export interface BjtPrimitive extends PrimitiveBase {
  readonly kind: 'bjt';
  /** [collector, base, emitter] */
  readonly terminals: readonly [Terminal, Terminal, Terminal];
  readonly polarity: 'npn' | 'pnp';
  /** Transport saturation current (A). */
  readonly saturationCurrent: Param;
  /** Forward current gain (β, hFE). */
  readonly forwardBeta: Param;
  /** Reverse current gain. */
  readonly reverseBeta: Param;
}

/**
 * An enhancement-mode MOSFET (#163): SPICE's Level 1 square-law model with a
 * threshold voltage, transconductance and channel-length modulation, plus an
 * optional body diode from source to drain (drain to source for P-channel).
 * No sub-threshold conduction; any gate capacitance is a separate capacitor.
 */
export interface MosfetPrimitive extends PrimitiveBase {
  readonly kind: 'mosfet';
  /** [drain, gate, source] */
  readonly terminals: readonly [Terminal, Terminal, Terminal];
  readonly polarity: 'nmos' | 'pmos';
  /** Threshold voltage magnitude |Vto| (V). */
  readonly thresholdVoltage: Param;
  /** Transconductance parameter KP (A/V²), with W = L. */
  readonly transconductance: Param;
  /** Channel-length modulation λ (1/V). Defaults to 0. */
  readonly channelLengthModulation?: Param;
  /** The body diode's saturation current (A); omitted means no body diode. */
  readonly bodyDiode?: Param;
  /**
   * Resistance in series with the channel (Ω), as a power MOSFET's bond wires,
   * leads and drift region (#271): with the channel's own 1 ÷ (KP·(V_GS − Vth))
   * it gives the on-resistance at each gate drive, which falls as the gate
   * voltage rises and levels off at this value. Omitted means none.
   */
  readonly seriesResistance?: Param;
  /**
   * Input capacitance C_iss from gate to source (F, #271): the charge a gate
   * driver has to move to switch the MOSFET. Omitted means none.
   */
  readonly gateCapacitance?: Param;
  /**
   * The gate's own series resistance R_G (Ω) in front of `gateCapacitance`, as
   * on a power MOSFET's datasheet. Defaults to 1 Ω when there is a gate capacitance.
   */
  readonly gateResistance?: Param;
  /**
   * How long (s) a floating gate takes to drift on (#271): with nothing driving
   * the gate, it charges from the drain through a leakage of this time
   * constant over `gateCapacitance`, so the MOSFET creeps on by itself, as a
   * real one picks up stray charge. Needs `gateCapacitance`.
   */
  readonly gateDriftTime?: Param;
}

/**
 * A junction FET (#271): SPICE's JFET square law, set by its datasheet
 * numbers. I_DSS is the drain current with the gate joined to the source, and
 * the pinch-off voltage V_P (V_GS(off)) is how far below the source the gate
 * must go to turn the channel off:
 *
 *   I_D = I_DSS · (1 − V_GS / V_P)²   in saturation
 *
 * It is lowered to the MOSFET element with a negative threshold (KP = 2·I_DSS ÷ V_P²)
 * plus the gate's two junction diodes to source and drain. N-channel only.
 */
export interface JfetPrimitive extends PrimitiveBase {
  readonly kind: 'jfet';
  /** [drain, gate, source] */
  readonly terminals: readonly [Terminal, Terminal, Terminal];
  /** I_DSS (A). */
  readonly saturationCurrent: Param;
  /** |V_P|, the pinch-off voltage magnitude (V); the gate turns it off this far below the source. */
  readonly pinchOffVoltage: Param;
  /** Channel-length modulation λ (1/V). Defaults to 0. */
  readonly channelLengthModulation?: Param;
  /** Saturation current of each gate junction (A). Defaults to 1e-14. */
  readonly gateSaturationCurrent?: Param;
}

export interface SwitchPrimitive extends PrimitiveBase {
  readonly kind: 'switch';
  readonly terminals: readonly [Terminal, Terminal];
  /** Closed when this evaluates to non-zero. */
  readonly closed: Param;
  /** When set, the switch is driven by this Stimulus instead (e.g. a held push button). */
  readonly stimulus?: string;
  /**
   * With a boolean Stimulus: closed while the Stimulus is false instead (the
   * other contact of a two-way switch).
   */
  readonly invert?: boolean;
  /**
   * For a numeric Stimulus: the switch closes when the value falls to
   * `closeAtOrBelow` and opens again only above `openAbove` (hysteresis), e.g.
   * a reed switch and magnet distance. Without it, a Stimulus closes the switch
   * when it is true (or non-zero).
   */
  readonly threshold?: { readonly closeAtOrBelow: number; readonly openAbove: number };
  /**
   * For a numeric Stimulus that picks a position (#289): the switch is closed
   * while the Stimulus, rounded to a whole number, is one of these, e.g. one
   * way of a rotary selector or one bit of a BCD thumbwheel's digit.
   */
  readonly closedAt?: readonly number[];
  /**
   * A relay's contacts (#76): the switch follows the current through an
   * inductor primitive of the same Component (its coil) instead. The coil is
   * energised once |current| reaches `pullIn` and released once it falls below
   * `dropOut` (A). A normally-closed contact is closed while the coil is released.
   */
  readonly control?: SwitchControl;
  /** A thermostat's contacts (ADR-0069): they follow a temperature. */
  readonly thermostat?: ThermostatDefinition;
  /** A time switch's contacts (ADR-0069): closed between two times of day. */
  readonly timer?: TimerDefinition;
}

/** Thermostat actions: keep something warm, keep it cool, or cut out once when hot. */
export const THERMOSTAT_MODES = ['heating', 'cooling', 'cut-out'] as const;
export type ThermostatMode = (typeof THERMOSTAT_MODES)[number];

/**
 * Contacts that follow a temperature (ADR-0069): the heating element wired in
 * series with them, or else the `stimulus` (the air around them).
 */
export interface ThermostatDefinition {
  /** °C. */
  readonly setTemperature: Param;
  /** °C between switching off and on again. */
  readonly differential: Param;
  /** An enum Setting whose value is a `ThermostatMode` (or a fixed `mode`). */
  readonly modeSetting?: string;
  /** A fixed action, for a thermostat built into its heater (#291): no Setting. */
  readonly mode?: ThermostatMode;
  /**
   * A numeric Stimulus (°C) read when no heating element is wired in series.
   * Left out (a thermostat built into its own heater, #291), it reads the room.
   */
  readonly stimulus?: string;
}

/** Contacts closed from `on` until `off`, in seconds after midnight, every day (ADR-0069). */
export interface TimerDefinition {
  readonly on: Param;
  readonly off: Param;
}

export interface SwitchControl {
  /**
   * Id of the inductor primitive whose current energises the coil, or of a
   * 0 V voltage source used as an ammeter (a TRIAC's or neon's own current, #273, #244).
   */
  readonly primitive: string;
  /** Coil current (A) at which the contacts change over. */
  readonly pullIn: number;
  /** Coil current (A) below which they change back. */
  readonly dropOut: number;
  /** Closed while the coil is released (the NC contact). */
  readonly normallyClosed?: boolean;
}

/**
 * An inductor (#74, #76): V = L · di/dt. A short circuit at DC, an open circuit
 * at the start of a Run (it carries no current yet), and its current can't
 * change instantly, which is what makes an inductive kick when it is switched off.
 */
export interface InductorPrimitive extends PrimitiveBase {
  readonly kind: 'inductor';
  readonly terminals: readonly [Terminal, Terminal];
  /** Henries. */
  readonly inductance: Param;
}

/**
 * The behaviours a digital block can have (ADR-0014). Each is a small
 * behavioural model in the solver's digital engine (`src/sim/digital.ts`),
 * reading its inputs through threshold comparators.
 */
export const DIGITAL_LOGIC = [
  'and',
  'or',
  'not',
  'nand',
  'nor',
  'xor',
  'dFlipFlop',
  'jkFlipFlop',
  'binaryCounter',
  'timer555',
  'servo',
  'hallSensor',
  'ultrasonic',
  'microcontroller',
  'halfBridgePair',
  'buzzer',
  'soundModule',
  /** An I2C device at an address (#172): a register device or an SSD1306 screen. */
  'i2cDevice',
  /** A DHT11 or DHT22 temperature and humidity sensor on one data line (#174). */
  'dht',
  /** An SPI device (#221, ADR-0082): a screen, an LED matrix driver, a touch controller. */
  'spiDevice',
  /** An HD44780 character LCD on its own Pins (#229). */
  'hd44780',
  /** A TM1637 4-digit display on its two-wire line (#232). */
  'tm1637',
  /** A chain of addressable (WS2812B-style) LEDs (#233, ADR-0082). */
  'ledChain',
  /** Light and colour sensors (#237): BH1750, TCS34725 and APDS-9960 on I2C, TCS3200 by frequency. */
  'bh1750',
  'tcs34725',
  'tcs3200',
  'apds9960',
  'timerSwitch',
  'pirSwitch',
  'dimmer',
  /** An IR receiver (#234, ADR-0084): OUT follows the IR light on the Bench, active low. */
  'irReceiver',
  /** An IR remote (#234): sends NEC messages while a key is held. */
  'irRemote',
  /** An infrared LED (#234): its light is an IR message while a board's IR sender drives it. */
  'irLed',
  /** A KY-040-style rotary encoder (#242): quadrature clicks as its knob's Stimulus turns. */
  'rotaryEncoder',
  /** An HX711 load-cell amplifier on its own clock and data lines (#240). */
  'hx711',
  /** A YF-S201-style water-flow sensor: pulses at 7.5 Hz per L/min (#240). */
  'flowSensor',
  /** An RCWL-0516 radar (#239): OUT high while motion is seen and for its hold time after. */
  'radarMotion',
  /** A stepper motor's rotor, turned by its energised coils (#243, ADR-0095). */
  'stepper',
  /** An A4988- or DRV8825-style STEP/DIR stepper driver (#243). */
  'stepDriver',
  /** One channel of a TB6612FNG-style dual motor driver (#243). */
  'motorBridge',
  /** A PCA9685-style 16-channel PWM driver on I2C (#243). */
  'pwmDriver',
  /** A gear motor's Hall-effect quadrature encoder (#243). */
  'hallEncoder',
  /** A continuous-rotation servo: pulse width sets speed and direction (#243). */
  'continuousServo',
  /** A 74HC595 shift register with output latches (#245). */
  'shiftRegister595',
  /** A 74HC165 parallel-in, serial-out shift register (#245). */
  'shiftRegister165',
  /** An analog multiplexer's address decoder: turns one channel's switch on (#245). */
  'analogMux',
  /** A microSD card module's card (#248, ADR-0107): SD commands over SPI to a pretend FAT filesystem. */
  'sdCard',
  /** A DS1307 real-time clock on I2C, with its coin cell and SQW (#241). */
  'ds1307',
  /** A DS3231 real-time clock on I2C: temperature, alarms and INT/SQW (#241). */
  'ds3231',
  /** A NEO-6M-style GPS module: NMEA sentences on its TX line once a second (#241). */
  'gpsModule',
  /** An RC522 RFID reader on SPI, and the MIFARE Classic tags held to it (#241). */
  'rc522',
  /** An nRF24L01 2.4 GHz radio on SPI (#245, #223): a Radio link by channel and address. */
  'nrf24',
  /** An HC-05 Bluetooth serial module on a UART (#247, #223): a Radio link by pair name. */
  'hc05',
  /** A DFPlayer Mini MP3 player on a UART (#247): plays the sound library's tracks. */
  'dfplayer',
  /** A DS18B20 temperature probe on a 1-Wire line (#238). */
  'ds18b20',
  /** A MAX6675 thermocouple amplifier on SPI (#238). */
  'max6675',
  /** An MQ gas sensor's heater: AO reads high until it has warmed up (#238). */
  'gasHeater',
  // #270 RS-485, CAN and I2S buses
  /** A MAX485-style RS-485 transceiver: DI, RO, DE, /RE onto the A/B pair (ADR-0100). */
  'rs485Transceiver',
  // #284 displays and meters
  /** A VFD tube's segments, lit where the grid and an anode are above the warm filament. */
  'vfdTube',
  /** A panel meter (#284): a moving-coil needle, or a digital voltmeter/ammeter's reading. */
  'panelMeter',
  // #279 microcontroller boards
  /** A USB-serial (FTDI-style) adapter: the Serial Monitor's bytes on TXD, a board's TX on RXD. */
  'usbSerialAdapter',
  // #277 data converters: the parallel ADC0804 and the current-output DAC0808.
  // (The SPI ones, MCP3008, MCP4131 and 23LC1024, are `spiDevice` kinds.)
  /** An ADC0804-style 8-bit ADC on CS, RD and WR, with INTR and eight data lines. */
  'adc0804',
  /** A DAC0808-style 8-bit DAC: its IOUT sinks a share of the reference current. */
  'dac0808',
  // #285 wireless modules
  /** A 433 MHz ASK transmitter: RadioHead packets on DATA go on the air (ADR-0084). */
  'ask433Tx',
  /** A 433 MHz receiver: DATA carries what it hears, noise when nothing sends. */
  'ask433Rx',
  /** An HC-06 Bluetooth serial module: the HC-05's slave-only sibling. */
  'hc06',
  /** An HM-10 Bluetooth Low Energy serial module. */
  'hm10',
  /** An SX127x LoRa radio on SPI. */
  'lora',
  /** #280 Shields: the motor shield's 74HC595-style latch. */
  'shieldLatch',
  // #282 light, motion and distance sensors: eight I2C chips, a lidar and a slotted encoder.
  'tsl2561',
  'veml7700',
  'as7341',
  'mpu9250',
  'bno055',
  'paj7620',
  'tfLuna',
  'ina226',
  'slotEncoder',
  // #287 audio modules (the VS1053 is a `spiDevice` kind)
  /** An ISD1820 voice recorder: records its microphone's sound Stimulus, plays it back. */
  'isd1820',
  /** A MAX98357-style I2S amplifier on the I2S bus (ADR-0100). */
  'i2sAmplifier',
  // #281 body, temperature and air sensors: two waveforms through a DAC, the I2C, SPI and
  // UART sensors, and the pulsed-LED dust sensor (ADR-0113).
  'pulseSensor',
  'ecgMonitor',
  'mlx90614',
  'amg8833',
  'max31865',
  'pms5003',
  'dustSensor',
  'mhz19',
  'scd40',
  // #283 liquid, weather, sound and other sensors
  /** A pH, TDS or turbidity board's analog output from its Stimulus (by `kind`). */
  'liquidProbe',
  /** A reed switch closed by turns or tips: an anemometer or a rain gauge. */
  'reedPulser',
  /** An analog microphone's output round its bias: MAX4466, MAX9814 or a bare electret (by `kind`). */
  'analogMic',
  /** An INMP441 I2S microphone (ADR-0100). */
  'inmp441',
  /** An optical fingerprint reader on serial (the Adafruit Fingerprint protocol). */
  'fingerprintReader',
  /** A Geiger counter's random counts. */
  'geigerTube',
  /** An OV7670 camera: SCCB registers and the picture on its parallel Pins. */
  'ov7670',
  // #286 wired and network comms
  /** An MCP2515 CAN controller on SPI, with its transceiver onto CANH and CANL (ADR-0100). */
  'mcp2515',
  /** A W5500 Ethernet controller on SPI, on the Pretend network (ADR-0064). */
  'w5500',
  /** A SIM800L GSM modem: AT commands on its UART, texts and calls to the pretend phone. */
  'sim800l',
  /** A PN532 NFC controller on I2C, SPI or UART, with the tag the `tag` Stimulus places. */
  'pn532',
  /** An RDM6300 125 kHz RFID reader: each tag's ID out of TX at 9600 baud. */
  'rdm6300',
  /** A TEA5767 FM radio on I2C, tuned to pretend stations. */
  'tea5767',
  /** Logic chips (#275): a CD4017-style decade counter with ten decoded outputs. */
  'decadeCounter',
  /** A CD4040/CD4060-style ripple counter of `bits` stages, outputs `q1`… (#275). */
  'rippleCounter',
  /** A CD4026-style decade counter with 7-segment outputs (#275). */
  'decadeDisplayCounter',
  /** A 4511-style BCD to 7-segment latch/decoder; `tails` draws 6 and 9 with tails (#275). */
  'bcdDecoder',
  /** A 74HC138-style 3-to-8 decoder with active-low outputs (#275). */
  'decoder3to8',
  /** A 74HC161-style synchronous 4-bit counter with parallel load (#275). */
  'presetCounter',
  /** A 74HC157-style quad 2-to-1 multiplexer (#275). */
  'mux2',
  /** A 74HC245-style octal bus transceiver (#275). */
  'busTransceiver',
  /** A 74HC573-style octal transparent latch with 3-state outputs (#275). */
  'octalLatch',
  /** A 74HC283-style 4-bit full adder (#275). */
  'adder4',
  /** A 74HC85-style 4-bit magnitude comparator (#275). */
  'magnitudeComparator',
  /** A flashing LED's built-in oscillator (#273): its open-drain output blinks the LED. */
  'flasher',
  /** A laser's beam (#273, #244): lit while the laser diode passes its threshold current. */
  'laserEmitter',
  /** A laser receiver (#244): OUT is HIGH while a lit laser is aimed at it and not blocked. */
  'laserReceiver',
  /**
   * A crystal oscillator module (#274, ADR-0100): a square wave at its
   * frequency on OUT while powered, implied (OUT held high) while it clocks a
   * Microcontroller chip.
   */
  'clockOscillator',
  /** A linear regulator's die temperature and thermal shutdown (#276). */
  'thermalLimit',
  /** An LM3914-style bar or dot display driver: ten comparators on a divider (#276). */
  'barGraph',
  /** An NE567-style tone decoder: its own RC oscillator, OUT low on a matching tone (#276). */
  'toneDecoder',
  /** A VCO that charges a timing capacitor from each end in turn (CD4046, XR2206; #276). */
  'bridgeVco',
  /** A CD4046's phase comparators: XOR and a phase-frequency detector (#276). */
  'phaseComparator',
  /** A TP4056-style Li-ion charger's control: charge state, LEDs and the cell's protection (#246). */
  'liIonCharger',
  /** A USB-serial bridge (#278): a UART on its Pins, the Serial monitor on the Bench's computer. */
  'usbSerial',
  /** An RS-232 line driver or receiver pair, such as the MAX232's (#278): inverts, while powered. */
  'rs232',
  /** A brushless motor's ESC (#288, ADR-0100): servo pulses set an averaged drive; it beeps to arm. */
  'esc',
  /** A 4-pin PWM PC fan's controller (#288): duty sets the speed, a tach output pulses twice a turn. */
  'pcFan',
  /** Reads a motor's back-EMF (#288): its speed, a pump's flow, a linear actuator's travel and end stops. */
  'motorSense',
] as const;
export type DigitalLogic = (typeof DIGITAL_LOGIC)[number];

/**
 * A digital block input read through a comparator. By default a logic input:
 * high above 60% of the supply and low below 40% (hysteresis), measured from
 * the block's ground. With `against`, it compares with another terminal
 * instead (the 555's comparators), with a small fixed hysteresis.
 */
export interface DigitalInput {
  readonly terminal: Terminal;
  /** Compare with this terminal's voltage instead of a fraction of the supply. */
  readonly against?: Terminal;
  /** True when the input is below the reference rather than above it. */
  readonly inverted?: boolean;
}

export interface DigitalOutput {
  readonly terminal: Terminal;
  /**
   * 'pushPull' drives high (the supply) or low (ground) through the output
   * resistance; 'openDrain' only pulls low through a switch, like a 555's
   * discharge Pin.
   *
   * #277 data converters: 'resistance' is a resistor from the terminal to
   * `to` whose value the logic sets (a digital pot's track), and 'current' a
   * current source from the terminal to `to` that the logic sets (a
   * current-output DAC's IOUT). Both use `LogicContext.analog`.
   */
  readonly type?: 'pushPull' | 'openDrain' | 'resistance' | 'current';
  /** The other end of a 'resistance' or 'current' output (default: the block's ground). */
  readonly to?: Terminal;
  /** A 'resistance' output's value before the logic first sets it (Ω). */
  readonly initial?: number;
}

export interface DigitalBlockPrimitive extends PrimitiveBase {
  readonly kind: 'digitalBlock';
  readonly logic: DigitalLogic;
  /** Input name (as the logic uses it) → how it is read. */
  readonly inputs: Readonly<Record<string, DigitalInput>>;
  /** Output name → where it drives. */
  readonly outputs: Readonly<Record<string, DigitalOutput>>;
  /** The supply Pins; outputs float when the supply is below about 2 V. */
  readonly power: { readonly vcc: Terminal; readonly gnd: Terminal };
  /** Delay from an input change to the output change (s). */
  readonly propagationDelay: number;
  /** Output resistance of push-pull outputs (Ω). */
  readonly outputResistance: number;
  /**
   * Numbers the logic reads, e.g. a servo's pulse range or a Hall sensor's
   * switching distance. A Param may come from a Setting (a sound module's tune
   * or tempo); it is re-read live when that Setting changes during a Run.
   */
  readonly params?: Readonly<Record<string, Param>>;
  /**
   * Serial ports on its Terminals, for a block that isn't a board: a module's
   * own port (#247), or the USB-serial adapter's (#279). Bytes a board sends
   * on the Net of `rx` reach it, and it sends on `tx` (ADR-0063).
   * Serial ports on the block's Pins (ADR-0063), for a block that isn't a
   * board but passes bytes, such as a USB-serial bridge (#278): bytes sent to
   * `rx`'s Net arrive at the block, and the block sends on `tx`.
   */
  readonly serial?: readonly {
    readonly port: string;
    readonly tx: Terminal;
    readonly rx: Terminal;
  }[];
}

export type PrimitiveDefinition =
  | ResistorPrimitive
  | CapacitorPrimitive
  | VoltageSourcePrimitive
  | CurrentSourcePrimitive
  | DiodePrimitive
  | BjtPrimitive
  | MosfetPrimitive
  | SwitchPrimitive
  | DigitalBlockPrimitive
  | InductorPrimitive
  | JfetPrimitive;

/** The Terminals a primitive connects to, for any kind. */
export function primitiveTerminals(primitive: PrimitiveDefinition): readonly Terminal[] {
  if (primitive.kind !== 'digitalBlock') return primitive.terminals;
  return [
    primitive.power.vcc,
    primitive.power.gnd,
    ...Object.values(primitive.inputs).flatMap((i) =>
      i.against === undefined ? [i.terminal] : [i.terminal, i.against],
    ),
    ...Object.values(primitive.outputs).flatMap((o) =>
      o.to === undefined ? [o.terminal] : [o.terminal, o.to],
    ),
  ];
}

// ---------------------------------------------------------------------------
// Stimuli (ADR-0022)
// ---------------------------------------------------------------------------

/**
 * A colour in front of a colour sensor (#222, ADR-0088): an sRGB colour as a
 * screen shows it, `r`, `g` and `b` whole numbers 0–255 (gamma-encoded, like
 * `#rrggbb`), and how brightly it is lit, `brightness` 0 (dark) to 1 (well
 * lit). Sensor logic reads it through `colourStimulus` (`stimulus-colour.ts`),
 * which also gives the linear-light channels a photodiode would see.
 */
export interface ColourValue {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly brightness: number;
}

/** A Stimulus a Component accepts during a Run: never saved, never undoable. */
export type StimulusSchema =
  | { readonly type: 'boolean'; readonly default: boolean }
  /** A colour in front of the part (#222): a swatch, a picker and presets during a Run. */
  | { readonly type: 'colour'; readonly default: ColourValue }
  /**
   * A keypad held during a Run (#234, an IR remote's keys): the value is the
   * index in `keys` of the key held down, or −1 (`default`) for none.
   */
  | { readonly type: 'keys'; readonly keys: readonly string[]; readonly default: number }
  /**
   * One of a few things held to the part during a Run (#241: an RFID tag):
   * the value is the index in `options` of the one there (`options[0]` is
   * usually none).
   */
  | { readonly type: 'choice'; readonly options: readonly string[]; readonly default: number }
  /**
   * A picture in front of a camera (#283, the OV7670): the value is the index
   * in `PICTURES` (`stimulus-picture.ts`) of the built-in picture chosen.
   */
  | { readonly type: 'picture'; readonly default: number }
  | {
      readonly type: 'number';
      readonly unit: string;
      readonly default: number;
      readonly min: number;
      readonly max: number;
      /** Keyboard step for the slider. */
      readonly step: number;
      /** Slider and 3D gesture work on a log scale (light level). */
      readonly logarithmic?: boolean;
    };

export type StimulusValue = boolean | number | ColourValue;

// ---------------------------------------------------------------------------
// Settings schema
// ---------------------------------------------------------------------------

export type SettingSchema =
  | {
      readonly type: 'number';
      readonly unit: string;
      readonly default: number;
      readonly min: number;
      readonly max: number;
      /** Only these values are allowed (for example the E12 series). */
      readonly allowed?: readonly number[];
    }
  | { readonly type: 'enum'; readonly options: readonly string[]; readonly default: string }
  | { readonly type: 'boolean'; readonly default: boolean };

// ---------------------------------------------------------------------------
// Ratings, checked during a Run (#38)
// ---------------------------------------------------------------------------

export interface Ratings {
  /** Absolute maximum current through `ratedPrimitive` (A). Above it the Component is damaged. */
  readonly maxCurrent?: Param;
  /** Current the Component is designed to run at continuously (A). Used in suggested fixes. */
  readonly continuousCurrent?: Param;
  /** Maximum voltage across `ratedPrimitive` in its normal direction (V). */
  readonly maxVoltage?: Param;
  /** Maximum reverse voltage for polarised parts (V). */
  readonly maxReverseVoltage?: Param;
  /** Maximum power dissipated by the whole Component (W). */
  readonly maxPower?: Param;
  /**
   * The primitive whose current and voltage are rated. Defaults to the first
   * primitive. For a transistor the current is the collector current and the
   * voltage is collector–emitter (emitter–collector for PNP).
   */
  readonly ratedPrimitive?: string;
  /**
   * Rate each of these primitives on its own instead (a display segment, an
   * RGB channel, one diode of a bridge): each gets its own Fault and is
   * damaged on its own. `maxPower` then applies to each primitive's power.
   */
  readonly ratedChannels?: readonly RatedChannel[];
  /** What a damaged Component becomes for the rest of the Run (ADR-0016). */
  readonly whenDamaged?: 'open' | 'short';
  /**
   * Rated in RMS over each mains cycle rather than moment by moment (#192): a
   * 230 V lamp sees 325 V peaks every cycle and is fine.
   */
  readonly rms?: boolean;
  /**
   * Supply Pins rated on their own (#243, ADR-0095): a module with a logic
   * supply and a motor supply has a limit for each, a Fault when either is
   * connected backwards, and (`needs`) a Fault when its motor supply is on
   * while its logic supply is off.
   */
  readonly supplies?: readonly SupplyRating[];
}

/** One supply Pin's rating (#243): its voltage measured from `reference`. */
export interface SupplyRating {
  readonly pin: string;
  readonly reference: string;
  /** Highest voltage without damage (V). */
  readonly max: number;
  /** Most reverse voltage it takes (V); left out, a reversed supply is not checked. */
  readonly maxReverse?: number;
  /** Translation key naming the supply in a Fault, e.g. `channel.motorSupply`. */
  readonly nameKey: string;
  /**
   * This supply needs another to be on first: while this one is above
   * `above` volts and that Pin is below `min`, the module gets a Fault.
   */
  readonly needs?: { readonly pin: string; readonly min: number; readonly above: number };
}

export interface RatedChannel {
  readonly primitive: string;
  /** Translation key naming the channel in a Fault, e.g. `channel.segmentA`. */
  readonly nameKey: string;
  /** This channel's own current limit (A), instead of the Component's `maxCurrent` (a board's 5 V pin, #233). */
  readonly maxCurrent?: number;
  /**
   * Seconds over which the current is averaged before it is compared with
   * `maxCurrent`, as a resettable fuse rides out a capacitor's first charge
   * (a board's 5 V pin). Left out, every step counts.
   */
  readonly surgeTime?: number;
}

/** A part of a Component that lights up with current: an LED, a display segment or an RGB channel. */
export interface LightDefinition {
  /** The diode primitive whose forward current sets the brightness. */
  readonly primitive: string;
  /** Light colour: a fixed colour name (see `LIGHT_COLOURS`) or the value of an enum Setting. */
  readonly colour: string | { readonly setting: string };
  /** Forward current (A) drawn at full brightness. */
  readonly fullCurrent: number;
  /**
   * The light is a hot filament (a resistor with `heat`, ADR-0069): it glows
   * with the filament's heat, so in proportion to its power, not its current.
   */
  readonly filament?: boolean;
  /**
   * A filament lamp instead (#193): the light follows the primitive's average
   * power over a mains cycle, full at this many watts (a Param, so it can be
   * the lamp's wattage Setting). `fullCurrent` is then unused.
   */
  readonly fullPower?: number;
  /** A household lamp's bulb (#291): how its light follows the mains, for its bulb type. */
  readonly bulb?: BulbDefinition;
}

/**
 * How a household lamp's bulb lights (#291). An incandescent or halogen bulb
 * glows with its filament's power, so it dims on a dimmer; a CFL's or an
 * LED's driver keeps its light steady until the voltage falls too low, then
 * it goes out. Each warms up at its own pace.
 */
export interface BulbDefinition {
  /** Its light, fully lit, as a fraction of a 100 W incandescent lamp's (0–1). */
  readonly ratedLevel: Param;
  /** The power it draws fully lit at its rated voltage (W). */
  readonly ratedPower: Param;
  /** Non-zero: a driver holds the light steady while the RMS voltage is at least `dropOut`. */
  readonly regulated: Param;
  /** RMS voltage below which a driver can no longer light it (V). */
  readonly dropOut: Param;
  /** Time constant of its warm-up (s); 0 is at once. */
  readonly warmUp: Param;
  /** Its light the moment it is switched on, as a fraction of full (a CFL starts at about half). */
  readonly warmStart: Param;
}

// ---------------------------------------------------------------------------
// Household wiring (#192-#196, #202)
// ---------------------------------------------------------------------------

/**
 * A protective device inside a Component (#195, #196): it watches the RMS
 * current of its sense primitives over each mains cycle and, when it trips,
 * opens its `opens` switch primitives for the rest of the Run or until its
 * reset Stimulus is pressed. A Run's Reset always restores it.
 */
export type ProtectionDefinition =
  | {
      readonly id: string;
      /**
       * `fuse` blows (and stays blown until Reset); `mcb` trips with a delay
       * that shortens as the current rises, and instantly at 5× its rating.
       */
      readonly type: 'fuse' | 'mcb';
      /** The primitive whose current is watched (a series resistor). */
      readonly sense: string;
      /** Rated current (A RMS): it never trips at or below this. */
      readonly rating: Param;
      readonly opens: readonly string[];
      /** A boolean Stimulus whose press puts a tripped device back on. */
      readonly reset?: string;
      /** Translation key naming the device in Faults, e.g. `protection.mcb1`. */
      readonly nameKey: string;
    }
  | {
      readonly id: string;
      /** An RCD: trips when the live and neutral currents differ by `threshold` or more. */
      readonly type: 'rcd';
      /**
       * The live and neutral sense primitives, both in the direction current
       * flows to the load, so their sum is the current leaking to earth.
       */
      readonly sense: readonly [string, string];
      /** Residual current that trips it (A RMS), e.g. 0.03. */
      readonly threshold: number;
      readonly opens: readonly string[];
      readonly reset?: string;
      readonly nameKey: string;
    };

/** How a Component takes part in household wiring checks and Diagnoses (#195, #196). */
export interface MainsRole {
  /** The source of mains: its live, neutral and earth Pins (the Mains supply). */
  readonly supply?: { readonly live: string; readonly neutral: string; readonly earth: string };
  /** Pin pairs a conductor passes straight through (a fuse, a switch, a plug's pins to its terminals). */
  readonly through?: readonly (readonly [string, string])[];
  /** A single-pole switch or fuse: it belongs in the live, never the neutral (#196). */
  readonly singlePole?: boolean;
  /** A load's live and neutral Pins: they must not be swapped (#195). */
  readonly load?: { readonly live: string; readonly neutral: string };
  /**
   * Exposed metal (an Internal Node such as `#case`): touching it while it is
   * at a dangerous voltage would give a shock (#196).
   */
  readonly exposedMetal?: string;
  /** The primitive bonding the exposed metal to its earth Pin (it carries any earth fault current). */
  readonly bond?: string;
  /** A motor whose speed follows a primitive's average power, full at `fullPower` watts. */
  readonly output?: { readonly primitive: string; readonly fullPower: number };
}

/** An electricity meter (#202): counts the energy through its sense primitive in kWh. */
export interface EnergyMeterDefinition {
  /** The series primitive the load current passes through. */
  readonly sense: string;
  /** The live and neutral terminals the voltage is measured across. */
  readonly voltage: readonly [Terminal, Terminal];
}

/**
 * Manufacturing tolerance: with tolerances on, the actual value of `setting`
 * is drawn within ±`fraction` of its nominal value (#78, ADR-0003).
 */
export interface ToleranceDefinition {
  readonly setting: string;
  /** e.g. 0.05 for ±5%. */
  readonly fraction: number;
}

export interface PinDefinition {
  readonly id: string;
  /** Short label such as '+', 'anode'. */
  readonly name: string;
  /** Translation key for the Pin's user-facing name, e.g. `pin.anode`. */
  readonly nameKey: string;
  /**
   * Position on the footprint in Holes (2.54 mm pitch), relative to the first Pin.
   * `x` runs along breadboard columns, `z` across rows.
   */
  readonly offset: { readonly x: number; readonly z: number };
  /**
   * May be left unconnected without a pre-power warning, e.g. the inputs of an
   * unused gate in a quad-gate IC.
   */
  readonly optional?: boolean;
}

/** The recipe the scene uses to build a 3D model procedurally (no model files). */
export interface GeometryRecipe {
  readonly kind: string;
  readonly params?: Readonly<Record<string, number | string | boolean>>;
}

/**
 * How a heat part changes the air temperature near it (#288): a Component
 * with a `temperature` Stimulus within `reach` mm of the part's `centre`
 * reads its own Stimulus plus `share` × (1 − distance ÷ `reach`) of the
 * heated resistor's rise above the room.
 */
export interface WarmsNearby {
  /** The resistor with `heat` whose temperature it is. */
  readonly primitive: string;
  /** Where its warm face is, from its first Pin (mm, definition frame). */
  readonly centre: { readonly x: number; readonly z: number };
  readonly reach: number;
  readonly share: number;
  /**
   * A Peltier module: while current flows into `plus`, the face near other
   * Components is its cold one, at `coolShare` (negative) of the rise.
   */
  readonly pump?: { readonly plus: string; readonly minus: string; readonly coolShare: number };
}

/** Where a Component is listed in the parts drawer. */
export type DrawerGroup =
  | 'power'
  | 'passives'
  | 'semiconductors'
  | 'ics'
  | 'logic'
  | 'indicators'
  | 'switches'
  | 'sensors'
  | 'actuators'
  | 'audio'
  | 'household'
  | 'microcontrollers'
  | 'connectors';

export interface ComponentDefinition {
  readonly id: string;
  /** Translation key for the user-facing name. */
  readonly nameKey: string;
  /** Translation key for the one-line description in the parts drawer. */
  readonly descriptionKey: string;
  readonly category:
    | 'source'
    | 'passive'
    | 'semiconductor'
    | 'ic'
    | 'switch'
    | 'reference'
    | 'sensor'
    | 'actuator'
    | 'microcontroller';
  readonly group: DrawerGroup;
  readonly geometry: GeometryRecipe;
  /**
   * A heat part (#288) changes the temperature Stimulus of Components near
   * it on the Bench, as it warms (or, a Peltier's cold face, cools).
   */
  readonly warmsNearby?: WarmsNearby;
  /** Stimuli this Component accepts during a Run (never saved, ADR-0022). */
  readonly stimuli?: Readonly<Record<string, StimulusSchema>>;
  readonly pins: readonly PinDefinition[];
  readonly settings: Readonly<Record<string, SettingSchema>>;
  readonly electrical: readonly PrimitiveDefinition[];
  readonly ratings?: Ratings;
  /** Parts that light up with current (#40, #69, #77). */
  readonly lights?: readonly LightDefinition[];
  /** Manufacturing tolerance on one Setting (#78). */
  readonly tolerance?: ToleranceDefinition;
  /** Pins joined inside the Component, e.g. a push button's paired legs. */
  readonly internalShorts?: readonly (readonly string[])[];
  /** Marks the 0 V reference Net (the Ground Component). */
  readonly isGround?: boolean;
  /** Pin used as the reference Net when the Circuit has no Ground (e.g. a battery's − terminal). */
  readonly referencePin?: string;
  /**
   * The Component runs a program (a microcontroller Board, #99, ADR-0008). Each
   * placed Component keeps its own program in the Circuit (`Component.program`);
   * this is the program a new one starts with.
   */
  readonly program?: {
    readonly default: string;
    /** The default Program in each other language the board takes (ADR-0061). */
    readonly defaults?: Partial<Readonly<Record<ProgramLanguage, string>>>;
  };
  /** A Microcontroller board or Single-board computer (ADR-0065). */
  readonly board?: BoardProfile;
  /**
   * Where it goes: in a Board's Holes (the default), or loose on the Bench
   * beside the breadboard with screw terminals that Wires connect to (the
   * household wiring Components, #192), or on the Bench wired with jumpers
   * to its header sockets or pins (the Uno-, Mega- and Pi-style boards;
   * ADR-0065), or standing on the Bench with terminals up on it (the Robot
   * chassis, #206; ADR-0072).
   */
  readonly mount?: 'board' | 'bench';
  /**
   * How high a Bench Component's terminals (not a board's headers) stand
   * above the Bench, where Wire ends land (mm): `TERMINAL_HEIGHT` unless it
   * says, for the household wiring Components' screw terminals (#192). The
   * Robot chassis's stand on its plate (#206).
   */
  readonly terminalHeight?: number;
  /** A Robot chassis (#206): its Board features and their terminals. */
  readonly robot?: RobotProfile;
  /** A line sensor that looks down at the floor (#236, ADR-0090). */
  readonly lineSensor?: LineSensorProfile;
  /** Protective devices: fuses, MCBs and RCDs (#195, #196). */
  readonly protection?: readonly ProtectionDefinition[];
  /** Its part in household wiring (#192-#196). */
  readonly mains?: MainsRole;
  /** An electricity meter (#202). */
  readonly meter?: EnergyMeterDefinition;
  /** What Wire ends plug into on a board that sits on the Bench: female sockets or male pins. */
  readonly headers?: 'sockets' | 'pins';
  /** A board's printed circuit board and its Board features (#180). */
  readonly boardBody?: BoardBody;
  /**
   * An IC socket (#290): a chip's Pins may go in the Holes its own Pins are
   * in, one chip Pin to each contact, so the chip sits in the socket.
   */
  readonly socket?: boolean;
  /**
   * A crocodile clip lead (#290): each Pin is a clip that grips one Wire end,
   * and the Wire from it is drawn as the lead, with the clip on whatever Pin,
   * lead or Hole it grips.
   */
  readonly clips?: boolean;
  /**
   * A clock source (#274, ADR-0100): a crystal, resonator or oscillator module
   * that sets the clock of a Microcontroller chip whose clock Pins it is wired
   * to, and (a crystal) oscillates in a Pierce oscillator round an inverter.
   */
  readonly clock?: ClockSourceDefinition;
}

/**
 * How a clock source is wired and what it gives (#274, ADR-0100). The
 * frequency is a Param (its Setting); `pins` are the two ends of the crystal
 * (or the resonator's), or the module's output and ground.
 */
export interface ClockSourceDefinition {
  /**
   * 'crystal': two leads, needs a load capacitor from each to ground.
   * 'resonator': two leads with its load capacitors built in on a middle
   * ground Pin. 'oscillator': a powered module that drives its own output.
   */
  readonly type: 'crystal' | 'resonator' | 'oscillator';
  /** Hz. */
  readonly frequency: Param;
  /** The crystal's or resonator's two ends; an oscillator's output first. */
  readonly pins: readonly [string, string];
  /** A resonator's built-in capacitors' ground Pin, or an oscillator's GND. */
  readonly ground?: string;
}

/** What a Robot chassis is, as data: its Board features in datasheet order (ADR-0072). */
export interface RobotProfile {
  readonly features: readonly {
    readonly id: string;
    /** Translation key naming the feature. */
    readonly nameKey: string;
    /** The Pins wired to it (none for the castor). */
    readonly pins: readonly string[];
  }[];
}

/**
 * A Component that looks down for a line (#236, ADR-0090). On the Bench its
 * Stimuli say what is under it; in an Arena Run, mounted under a Robot
 * chassis (its `mount` Setting), each channel reads the floor below it by a
 * downward ray cast instead.
 */
export interface LineSensorProfile {
  readonly channels: readonly LineSensorChannel[];
}

export interface LineSensorChannel {
  /** How far (mm) to the right of the sensor's middle this channel looks. */
  readonly across: number;
  /** The Stimulus the floor sets. */
  readonly stimulus: string;
  /**
   * `proximity`: a distance Stimulus (cm) that reads the sensor's height over
   * a surface that reflects and its maximum over one that doesn't (a module
   * with a threshold). `reflectance`: a reflectance Stimulus (%).
   */
  readonly reads: 'proximity' | 'reflectance';
  /** With `reflectance`: a distance Stimulus (mm) set to the gap below the sensor. */
  readonly distance?: string;
}

/** Whether a definition sits on the Bench rather than in a Board's Holes. */
export function sitsOnBench(definition: Pick<ComponentDefinition, 'mount'>): boolean {
  return definition.mount === 'bench';
}

// ---------------------------------------------------------------------------
// Board features (#180)
// ---------------------------------------------------------------------------

/**
 * How a Board feature looks; the scene draws each kind procedurally, and the
 * Rebuild the board Quiz uses it to say what goes where.
 */
export const BOARD_FEATURE_KINDS = [
  'chip',
  'module',
  'usbSerial',
  'flash',
  'regulator',
  'crystal',
  'button',
  'usb',
  'dcJack',
  'icsp',
  'header',
  'led',
  'jumper',
  // #279 wireless and other boards: the micro:bit-style board's LED matrix and
  // motion sensor, the ESP32-CAM-style board's camera and microSD slot, and a
  // chip antenna or antenna socket.
  'display',
  'sensor',
  'camera',
  'sdCard',
  'antenna',
] as const;
export type BoardFeatureKind = (typeof BOARD_FEATURE_KINDS)[number];

/**
 * A box on the board, in millimetres from the first Pin (x along the board,
 * z across it, as Pin offsets times the pitch), standing `h` mm above the top
 * of the printed circuit board. `rotate` turns it 45° (a chip set diagonally).
 */
export interface FeatureBox {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly rotate?: boolean;
}

/**
 * A named part of a board that is not a Component (#180): its chip,
 * regulator, crystal, USB-to-serial chip, buttons, connectors and headers.
 * It can't be wired, has no Settings and can't be removed; the datasheets,
 * the Find the part Quizzes and Rebuild the board all read it.
 */
export interface BoardFeature {
  readonly id: string;
  readonly kind: BoardFeatureKind;
  /** Translation key for its name, e.g. `feature.chip` ("{part} microcontroller"). */
  readonly nameKey: string;
  /** Values for the name's placeholders, such as `{ part: 'ATmega328P' }`. Never translated. */
  readonly nameParams?: Readonly<Record<string, string>>;
  /** Translation key for its one-line purpose. */
  readonly purposeKey: string;
  /** Its geometry: one box, or several (a header in two rows). */
  readonly boxes: readonly FeatureBox[];
  /**
   * Leads soldered to the board, for Rebuild the board (#183): how many
   * joints, and whether it only fits one way round (a chip's notch).
   */
  readonly leads?: { readonly count: number; readonly polarised: boolean };
}

/** A board's printed circuit board, in millimetres from its first Pin (x along, z across). */
export interface BoardBody {
  /** Centre and size of the board outline. */
  readonly centre: { readonly x: number; readonly z: number };
  readonly size: { readonly x: number; readonly z: number };
  /** Solder mask colour as a hex number. */
  readonly colour: number;
  readonly features: readonly BoardFeature[];
}

// ---------------------------------------------------------------------------
// Microcontroller boards and Single-board computers (ADR-0065)
// ---------------------------------------------------------------------------

/** One I/O Pin a Program can use, by the number the Program calls it. */
export interface BoardIoPin {
  /** The Pin id on the definition, or an internal Node `#name` (an LED not on a header). */
  readonly pin: string;
  /** The number a Program uses, e.g. 13 for `digitalWrite(13, HIGH)`. */
  readonly number: number;
  /** ADC channel, for Pins `analogRead` can read. */
  readonly adc?: number;
  /** Hardware PWM for `analogWrite`. */
  readonly pwm?: boolean;
  /** Can't be an output (the ESP32's GPIO 34–39). */
  readonly inputOnly?: boolean;
  /** Takes 5 V although the board's Logic voltage is 3.3 V (marked FT on a Blue Pill). */
  readonly fiveVoltTolerant?: boolean;
  /**
   * A DAC output (#279): `analogWrite` gives a steady voltage between these
   * fractions of the Logic voltage, not PWM (the Due-style board's DAC0 and
   * DAC1 span 1/6 to 5/6; the XIAO-style board's A0 the whole range).
   */
  readonly dac?: { readonly min: number; readonly max: number };
  /** Has a capacitive touch sensor (MicroPython's `TouchPad` on the ESP32s; #226). */
  readonly touch?: boolean;
}

/** A serial port: `Serial`, `Serial1`… in C, or a device path or UART number in Python. */
export interface BoardUart {
  /** The name a Program uses: `Serial`, `Serial1`, or a Python port such as `/dev/serial0`. */
  readonly port: string;
  /** TX and RX Pin ids. */
  readonly tx: string;
  readonly rx: string;
}

/**
 * A hardware SPI port (#221, ADR-0082): `SPI` (and `SPI1`) in C, `SPI(0)` or
 * `SPI(1)` in MicroPython. Pin ids for SCK, MOSI, MISO and the usual chip select.
 */
export interface BoardSpi {
  /** The name a Program uses: `SPI`, `SPI1`; MicroPython numbers them in this order. */
  readonly port: string;
  readonly sck: string;
  readonly mosi: string;
  readonly miso: string;
  /** The Pin the board's examples use for chip select (SS, CS0, NSS). */
  readonly cs: string;
}

/** A language a Program can be written in (ADR-0008, ADR-0061). */
export const PROGRAM_LANGUAGES = ['c', 'python'] as const;
export type ProgramLanguage = (typeof PROGRAM_LANGUAGES)[number];

/**
 * What a Microcontroller board or Single-board computer is, as data: its chip,
 * Logic voltage, ADC, I/O Pins by Program number, buses and languages. The
 * solver's board block, the C and Python interpreters, the Library datasheet
 * and the board comparison all read it, so no fact is written twice (ADR-0027).
 */
export interface BoardProfile {
  readonly kind: 'microcontroller' | 'computer';
  /** The chip's part number, e.g. 'ATmega328P'. */
  readonly chip: string;
  readonly clockMHz: number;
  /** Flash (program) memory and RAM, in kilobytes. */
  readonly flashKB: number;
  readonly ramKB: number;
  /** The voltage the I/O Pins work at: 5 or 3.3 (V). */
  readonly logicVoltage: number;
  /** Input thresholds as fractions of the Logic voltage: reads HIGH above `high`, LOW below `low`. */
  readonly inputThreshold: { readonly low: number; readonly high: number };
  /** ADC resolution in bits (10 gives 0–1023); 0 for a board without an ADC. */
  readonly adcBits: number;
  readonly io: readonly BoardIoPin[];
  /** Pin-number constants a Program may use (`A0`, `LED_BUILTIN`, `PA0`, `D5` …). */
  readonly constants: Readonly<Record<string, number>>;
  /** Number of the on-board LED's Pin, and whether LOW lights it. */
  readonly ledBuiltin: number;
  readonly ledActiveLow?: boolean;
  /**
   * The on-board LED is an addressable RGB LED (the ESP32-S3-style board's,
   * #228). Until addressable-LED lines are simulated (#221) it lights white
   * while its Pin is high or a NeoPixel write gives it a colour.
   */
  readonly ledAddressable?: boolean;
  /** PWM frequency of `analogWrite` (Hz), and Pins on a faster timer. */
  readonly pwmFrequency: number;
  readonly fastPwm?: { readonly pins: readonly number[]; readonly frequency: number };
  readonly uarts: readonly BoardUart[];
  /**
   * Pin numbers that can trigger a pin interrupt (`attachInterrupt`, `Pin.irq`;
   * #225, ADR-0087). Every I/O Pin when left out.
   */
  readonly interruptPins?: readonly number[];
  /**
   * Interrupts are numbered in `interruptPins` order (an AVR's INT0, INT1 …),
   * so `digitalPinToInterrupt(2)` is 0. Otherwise an interrupt's number is its
   * Pin's (an ESP32, an RP2040).
   */
  readonly interruptsByNumber?: boolean;
  /** Default I2C Pins (`Wire`). */
  readonly i2c?: { readonly sda: string; readonly scl: string };
  /** Hardware SPI ports, the default (`SPI`) first (#221). */
  readonly spi?: readonly BoardSpi[];
  readonly languages: readonly ProgramLanguage[];
  /** The modules a Python Program may import on this board (ADR-0061). */
  readonly pythonModules?: readonly string[];
  /** Built-in libraries only some boards have: the Wi-Fi headers (`WiFi`, `HTTPClient`; ADR-0064). */
  readonly libraries?: readonly string[];
  readonly wifi: boolean;
  readonly bluetooth: boolean;
  /** A Single-board computer's pretend boot before its Program starts (s). */
  readonly bootTime?: number;
  /**
   * The board's USB socket (#178, ADR-0071): a Pin joined to its 5 V rail. A
   * Wire between two boards' USB Pins is a USB link, carrying 5 V and the
   * serial port `port` both ways, with no common-ground check.
   */
  readonly usb?: { readonly pin: string; readonly port: string };
  /** Other names a Program may open a serial port by (`/dev/ttyUSB0` → `/dev/ttyACM0`). */
  readonly portAliases?: Readonly<Record<string, string>>;
  // #279 microcontroller boards
  /**
   * No USB socket (the Pro Mini-style board): `Serial` goes out on its TX Pin
   * only, so the Serial Monitor shows it through a USB-serial adapter.
   */
  readonly noUsb?: boolean;
  /**
   * Native USB (the Pro Micro-, Due- and Digispark-style boards): `Keyboard`,
   * `Mouse` or `DigiKeyboard` type into the pretend computer's text box.
   */
  readonly usbHid?: boolean;
  /** Pin names a MicroPython Program may give `Pin()` on this board (`'C13'`, `'A0_D0'`). */
  readonly pythonPins?: Readonly<Record<string, number>>;
  /**
   * Pins that hold the chip in reset while LOW (#279): an ESP8266's RST and
   * CH_PD (EN). The Program stops, every Pin floats, and it starts again from
   * the top when they all go HIGH. Left out, the board has none on its header.
   */
  readonly resetPins?: readonly string[];
  /**
   * Deep sleep (#279): `ESP.deepSleep(µs)` and `machine.deepsleep(ms)` stop the
   * Program and float the Pins. At the end of the sleep the chip pulses this
   * GPIO (an ESP8266's GPIO 16, D0) LOW: wired to a reset Pin, that wakes it.
   */
  readonly deepSleepWake?: number;
  /**
   * The board is on the pretend network from power-up (#279): a Single-board
   * computer's operating system has joined Wi-Fi before the Program starts,
   * so `requests` works without a `network` module.
   */
  readonly networkAtBoot?: boolean;
  /**
   * A Microcontroller chip's own clock and reset Pins (#269, ADR-0098): it
   * has no crystal or reset circuit of its own, so these are wired to it.
   */
  readonly bareChip?: ChipProfile;
  /**
   * Headers this chip's C can't `#include` because it lacks the hardware
   * (the ATtiny85 has no TWI or SPI port, so no `Wire` or `SPI`; #269).
   */
  readonly lacksHeaders?: readonly string[];
}

/** The clock Settings a Microcontroller chip offers (#269). */
export const CHIP_CLOCKS = ['internal', 'crystal'] as const;
export type ChipClock = (typeof CHIP_CLOCKS)[number];

/** What a Microcontroller chip needs wired to run (#269, ADR-0098). */
export interface ChipProfile {
  /** The supply Pins: VCC and GND, and the ADC's supply AVCC if it has one. */
  readonly vcc: string;
  readonly gnd: string;
  readonly avcc?: string;
  /** The active-low RESET Pin, pulled up inside by about 40 kΩ. */
  readonly reset: string;
  /** XTAL1 and XTAL2: where a crystal goes when the clock Setting is `crystal`. */
  readonly xtal1: string;
  readonly xtal2: string;
  /** The internal oscillator's frequency (Hz): 8 MHz. */
  readonly internalHz: number;
  /** Slowest and fastest crystal the oscillator runs with (Hz). */
  readonly crystalHz: { readonly min: number; readonly max: number };
}

/** A Hole or Pad position, Board-local, on the top surface, in millimetres. */
export interface HolePosition {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  /**
   * How far the Hole's mouth stands above the Board's top (mm), for one in a
   * part that stands on it: a Shield's header socket or stuck-on mini
   * breadboard (#267). Absent is 0, a Hole in the Board's own surface.
   */
  readonly y?: number;
}

/** The physical Board: its size and where every Hole and Pad is. */
export interface BoardLayout {
  /** Size in millimetres; the top surface is at `y = size.y`. */
  readonly size: { readonly x: number; readonly y: number; readonly z: number };
  readonly pitch: number;
  readonly holes: readonly HolePosition[];
  readonly pads: readonly HolePosition[];
}

/**
 * A Shield (#267, ADR-0096): a Board that stacks onto a Microcontroller
 * board's headers. Each stacking-header Hole sits over the board Pin of the
 * same position and joins it in the netlist with no Wire.
 */
export interface ShieldProfile {
  /**
   * The header layout it is made for: `uno` fits Uno- and Mega-style boards
   * (a Mega carries the Uno's headers in the same places); `mega` only
   * Mega-style ones. A board fits when it has every joined Pin, each right
   * under its Hole.
   */
  readonly header: 'uno' | 'mega';
  /** Stacking-header Hole id → the board Pin id it plugs into. */
  readonly joins: Readonly<Record<string, string>>;
}

/**
 * A Component fitted to a Shield at the factory (#280): its chips, LCD,
 * buttons and resistors. Each is added with the Shield, in its own Holes,
 * and is simulated like any other Component.
 */
export interface FittedComponent {
  /** Its id in the Circuit is `<Shield's Board id>-<key>`. */
  readonly key: string;
  readonly definitionId: string;
  /** Pin id → the Shield's Hole it sits in. */
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Readonly<Record<string, number | string | boolean>>;
  readonly rotation?: number;
}

export interface BoardDefinition {
  readonly id: string;
  readonly nameKey: string;
  readonly descriptionKey: string;
  readonly holes: readonly string[];
  readonly pads: readonly string[];
  /** Each group is a set of Hole/Pad ids joined inside the Board (a strip or a rail). */
  readonly connectionGroups: readonly (readonly string[])[];
  readonly layout: BoardLayout;
  readonly geometry: GeometryRecipe;
  /** A Shield that stacks onto a Microcontroller board (#267, ADR-0096). */
  readonly shield?: ShieldProfile;
  /** #280 Shields: Components fitted to it, added with it. */
  readonly fitted?: readonly FittedComponent[];
  /**
   * Its connection groups are copper strips, in order along the strip, that
   * a Track cut can break at any Hole (a stripboard, #268, ADR-0097).
   */
  readonly trackCuts?: boolean;
}

export interface DefinitionRegistry {
  component(id: string): ComponentDefinition | undefined;
  board(id: string): BoardDefinition | undefined;
}

export function createRegistry(
  components: readonly ComponentDefinition[],
  boards: readonly BoardDefinition[],
): DefinitionRegistry {
  const componentMap = new Map(components.map((d) => [d.id, d]));
  const boardMap = new Map(boards.map((d) => [d.id, d]));
  return {
    component: (id) => componentMap.get(id),
    board: (id) => boardMap.get(id),
  };
}
