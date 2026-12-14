<!--
  "Why isn't it working?" (#86, PRD §6.4): the probable causes found by the
  rule-based diagnostics, each with a plain-English explanation and a fix,
  highlighted on the Bench. Updates as the Circuit changes.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import type { Diagnosis, DiagnosisRule } from '../../learning/diagnostics/diagnose';
  import { editor } from '../editor.svelte';
  import { componentName } from '../labels';
  import { pinName } from '../pinText';
  import { diagnostics } from './diagnostics.svelte';

  let heading = $state<HTMLElement | null>(null);
  const results = $derived(diagnostics.results);

  $effect(() => {
    diagnostics.highlight(results);
  });

  $effect(() => {
    heading?.focus();
  });

  /** What a message can name: the part, its Pins, the other part, and the rule's own data. */
  type Words = { name: string; pins: string; other: string } & Record<string, string>;

  const TEXT: Record<
    DiagnosisRule,
    {
      title: () => string;
      explain: (p: Words) => string;
      fix: (p: Words) => string;
    }
  > = {
    ledWithoutResistor: {
      title: m['diagnose.ledWithoutResistor.title'],
      explain: m['diagnose.ledWithoutResistor.explain'],
      fix: m['diagnose.ledWithoutResistor.fix'],
    },
    sameStrip: {
      title: m['diagnose.sameStrip.title'],
      explain: m['diagnose.sameStrip.explain'],
      fix: m['diagnose.sameStrip.fix'],
    },
    reversedPolarity: {
      title: m['diagnose.reversedPolarity.title'],
      explain: m['diagnose.reversedPolarity.explain'],
      fix: m['diagnose.reversedPolarity.fix'],
    },
    openSwitch: {
      title: m['diagnose.openSwitch.title'],
      explain: m['diagnose.openSwitch.explain'],
      fix: m['diagnose.openSwitch.fix'],
    },
    missingGround: {
      title: m['diagnose.missingGround.title'],
      explain: m['diagnose.missingGround.explain'],
      fix: m['diagnose.missingGround.fix'],
    },
    unconnectedPin: {
      title: m['diagnose.unconnectedPin.title'],
      explain: m['diagnose.unconnectedPin.explain'],
      fix: m['diagnose.unconnectedPin.fix'],
    },
    // The Robot chassis first, then the bench supply or mains adapter (#206).
    robotNeedsBattery: {
      title: m['diagnose.robotNeedsBattery.title'],
      explain: ({ name, other }) =>
        m['diagnose.robotNeedsBattery.explain']({ name, supply: other }),
      fix: ({ other }) => m['diagnose.robotNeedsBattery.fix']({ supply: other }),
    },
    uartTxToTx: {
      title: m['diagnose.uartTxToTx.title'],
      explain: (p) => m['diagnose.uartTxToTx.explain'](p as never),
      fix: (p) => m['diagnose.uartTxToTx.fix'](p as never),
    },
    uartNoCommonGround: {
      title: m['diagnose.uartNoCommonGround.title'],
      explain: (p) => m['diagnose.uartNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.uartNoCommonGround.fix'](p as never),
    },
    uartBaudMismatch: {
      title: m['diagnose.uartBaudMismatch.title'],
      explain: (p) => m['diagnose.uartBaudMismatch.explain'](p as never),
      fix: (p) => m['diagnose.uartBaudMismatch.fix'](p as never),
    },
    uartVoltage: {
      title: m['diagnose.uartVoltage.title'],
      explain: (p) => m['diagnose.uartVoltage.explain'](p as never),
      fix: (p) => m['diagnose.uartVoltage.fix'](p as never),
    },
    // #279 microcontroller boards
    noUsbNeedsAdapter: {
      title: m['diagnose.noUsbNeedsAdapter.title'],
      explain: ({ name }) => m['diagnose.noUsbNeedsAdapter.explain']({ name }),
      fix: m['diagnose.noUsbNeedsAdapter.fix'],
    },
    i2cSwapped: {
      title: m['diagnose.i2cSwapped.title'],
      explain: (p) => m['diagnose.i2cSwapped.explain'](p as never),
      fix: (p) => m['diagnose.i2cSwapped.fix'](p as never),
    },
    i2cNoCommonGround: {
      title: m['diagnose.i2cNoCommonGround.title'],
      explain: (p) => m['diagnose.i2cNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.i2cNoCommonGround.fix'](p as never),
    },
    i2cNoPullups: {
      title: m['diagnose.i2cNoPullups.title'],
      explain: (p) => m['diagnose.i2cNoPullups.explain'](p as never),
      fix: (p) => m['diagnose.i2cNoPullups.fix'](p as never),
    },
    i2cWrongAddress: {
      title: m['diagnose.i2cWrongAddress.title'],
      explain: (p) => m['diagnose.i2cWrongAddress.explain'](p as never),
      fix: (p) => m['diagnose.i2cWrongAddress.fix'](p as never),
    },
    i2cDuplicateAddress: {
      title: m['diagnose.i2cDuplicateAddress.title'],
      explain: (p) => m['diagnose.i2cDuplicateAddress.explain'](p as never),
      fix: (p) => m['diagnose.i2cDuplicateAddress.fix'](p as never),
    },
    spiCsNotDriven: {
      title: m['diagnose.spiCsNotDriven.title'],
      explain: (p) => m['diagnose.spiCsNotDriven.explain'](p as never),
      fix: (p) => m['diagnose.spiCsNotDriven.fix'](p as never),
    },
    // #277: a 23LC1024's HOLD pin.
    spiHoldNotHigh: {
      title: m['diagnose.spiHoldNotHigh.title'],
      explain: (p) => m['diagnose.spiHoldNotHigh.explain'](p as never),
      fix: (p) => m['diagnose.spiHoldNotHigh.fix'](p as never),
    },
    spiMosiMisoSwapped: {
      title: m['diagnose.spiMosiMisoSwapped.title'],
      explain: (p) => m['diagnose.spiMosiMisoSwapped.explain'](p as never),
      fix: (p) => m['diagnose.spiMosiMisoSwapped.fix'](p as never),
    },
    // #284 displays and meters
    spiClockDataSwapped: {
      title: m['diagnose.spiClockDataSwapped.title'],
      explain: (p) => m['diagnose.spiClockDataSwapped.explain'](p as never),
      fix: (p) => m['diagnose.spiClockDataSwapped.fix'](p as never),
    },
    st7920SerialModeOff: {
      title: m['diagnose.st7920SerialModeOff.title'],
      explain: (p) => m['diagnose.st7920SerialModeOff.explain'](p as never),
      fix: (p) => m['diagnose.st7920SerialModeOff.fix'](p as never),
    },
    spiNoSck: {
      title: m['diagnose.spiNoSck.title'],
      explain: (p) => m['diagnose.spiNoSck.explain'](p as never),
      fix: (p) => m['diagnose.spiNoSck.fix'](p as never),
    },
    spiModeMismatch: {
      title: m['diagnose.spiModeMismatch.title'],
      explain: (p) => m['diagnose.spiModeMismatch.explain'](p as never),
      fix: (p) => m['diagnose.spiModeMismatch.fix'](p as never),
    },
    spiNoCommonGround: {
      title: m['diagnose.spiNoCommonGround.title'],
      explain: (p) => m['diagnose.spiNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.spiNoCommonGround.fix'](p as never),
    },
    ledDataLevel: {
      title: m['diagnose.ledDataLevel.title'],
      explain: (p) => m['diagnose.ledDataLevel.explain'](p as never),
      fix: (p) => m['diagnose.ledDataLevel.fix'](p as never),
    },
    ledDataMarginal: {
      title: m['diagnose.ledDataMarginal.title'],
      explain: (p) => m['diagnose.ledDataMarginal.explain'](p as never),
      fix: (p) => m['diagnose.ledDataMarginal.fix'](p as never),
    },
    ledNoSeriesResistor: {
      title: m['diagnose.ledNoSeriesResistor.title'],
      explain: (p) => m['diagnose.ledNoSeriesResistor.explain'](p as never),
      fix: (p) => m['diagnose.ledNoSeriesResistor.fix'](p as never),
    },
    ledNoCapacitor: {
      title: m['diagnose.ledNoCapacitor.title'],
      explain: (p) => m['diagnose.ledNoCapacitor.explain'](p as never),
      fix: (p) => m['diagnose.ledNoCapacitor.fix'](p as never),
    },
    ledNoCommonGround: {
      title: m['diagnose.ledNoCommonGround.title'],
      explain: (p) => m['diagnose.ledNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.ledNoCommonGround.fix'](p as never),
    },
    twoWireSwapped: {
      title: m['diagnose.twoWireSwapped.title'],
      explain: (p) => m['diagnose.twoWireSwapped.explain'](p as never),
      fix: (p) => m['diagnose.twoWireSwapped.fix'](p as never),
    },
    twoWireNoCommonGround: {
      title: m['diagnose.twoWireNoCommonGround.title'],
      explain: (p) => m['diagnose.twoWireNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.twoWireNoCommonGround.fix'](p as never),
    },
    // #270 RS-485, CAN and I2S buses
    rs485DriverOff: {
      title: m['diagnose.rs485DriverOff.title'],
      explain: (p) => m['diagnose.rs485DriverOff.explain'](p as never),
      fix: (p) => m['diagnose.rs485DriverOff.fix'](p as never),
    },
    rs485Collision: {
      title: m['diagnose.rs485Collision.title'],
      explain: (p) => m['diagnose.rs485Collision.explain'](p as never),
      fix: (p) => m['diagnose.rs485Collision.fix'](p as never),
    },
    rs485Swapped: {
      title: m['diagnose.rs485Swapped.title'],
      explain: (p) => m['diagnose.rs485Swapped.explain'](p as never),
      fix: (p) => m['diagnose.rs485Swapped.fix'](p as never),
    },
    rs485NoTermination: {
      title: m['diagnose.rs485NoTermination.title'],
      explain: (p) => m['diagnose.rs485NoTermination.explain'](p as never),
      fix: (p) => m['diagnose.rs485NoTermination.fix'](p as never),
    },
    canNoAck: {
      title: m['diagnose.canNoAck.title'],
      explain: (p) => m['diagnose.canNoAck.explain'](p as never),
      fix: (p) => m['diagnose.canNoAck.fix'](p as never),
    },
    canNoTermination: {
      title: m['diagnose.canNoTermination.title'],
      explain: (p) => m['diagnose.canNoTermination.explain'](p as never),
      fix: (p) => m['diagnose.canNoTermination.fix'](p as never),
    },
    canSwapped: {
      title: m['diagnose.canSwapped.title'],
      explain: (p) => m['diagnose.canSwapped.explain'](p as never),
      fix: (p) => m['diagnose.canSwapped.fix'](p as never),
    },
    canBitrateMismatch: {
      title: m['diagnose.canBitrateMismatch.title'],
      explain: (p) => m['diagnose.canBitrateMismatch.explain'](p as never),
      fix: (p) => m['diagnose.canBitrateMismatch.fix'](p as never),
    },
    i2sClocksSwapped: {
      title: m['diagnose.i2sClocksSwapped.title'],
      explain: (p) => m['diagnose.i2sClocksSwapped.explain'](p as never),
      fix: (p) => m['diagnose.i2sClocksSwapped.fix'](p as never),
    },
    i2sDirection: {
      title: m['diagnose.i2sDirection.title'],
      explain: (p) => m['diagnose.i2sDirection.explain'](p as never),
      fix: (p) => m['diagnose.i2sDirection.fix'](p as never),
    },
    i2sChannel: {
      title: m['diagnose.i2sChannel.title'],
      explain: (p) => m['diagnose.i2sChannel.explain'](p as never),
      fix: (p) => m['diagnose.i2sChannel.fix'](p as never),
    },
    // #287 audio modules
    i2sNoCommonGround: {
      title: m['diagnose.i2sNoCommonGround.title'],
      explain: (p) => m['diagnose.i2sNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.i2sNoCommonGround.fix'](p as never),
    },
    irCovered: {
      title: m['diagnose.irCovered.title'],
      explain: (p) => m['diagnose.irCovered.explain'](p as never),
      fix: (p) => m['diagnose.irCovered.fix'](p as never),
    },
    irNoCommonGround: {
      title: m['diagnose.irNoCommonGround.title'],
      explain: (p) => m['diagnose.irNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.irNoCommonGround.fix'](p as never),
    },
    irWrongPin: {
      title: m['diagnose.irWrongPin.title'],
      explain: (p) => m['diagnose.irWrongPin.explain'](p as never),
      fix: (p) => m['diagnose.irWrongPin.fix'](p as never),
    },
    irNoLed: {
      title: m['diagnose.irNoLed.title'],
      explain: (p) => m['diagnose.irNoLed.explain'](p as never),
      fix: (p) => m['diagnose.irNoLed.fix'](p as never),
    },
    irLedReversed: {
      title: m['diagnose.irLedReversed.title'],
      explain: (p) => m['diagnose.irLedReversed.explain'](p as never),
      fix: (p) => m['diagnose.irLedReversed.fix'](p as never),
    },
    sdLowSupply: {
      title: m['diagnose.sdLowSupply.title'],
      explain: (p) => m['diagnose.sdLowSupply.explain'](p as never),
      fix: (p) => m['diagnose.sdLowSupply.fix'](p as never),
    },
    sdNoMiso: {
      title: m['diagnose.sdNoMiso.title'],
      explain: (p) => m['diagnose.sdNoMiso.explain'](p as never),
      fix: (p) => m['diagnose.sdNoMiso.fix'](p as never),
    },
    moduleTxToTx: {
      title: m['diagnose.moduleTxToTx.title'],
      explain: (p) => m['diagnose.moduleTxToTx.explain'](p as never),
      fix: (p) => m['diagnose.moduleTxToTx.fix'](p as never),
    },
    radioUnpowered: {
      title: m['diagnose.radioUnpowered.title'],
      explain: (p) => m['diagnose.radioUnpowered.explain'](p as never),
      fix: (p) => m['diagnose.radioUnpowered.fix'](p as never),
    },
    nrf24WrongPin: {
      title: m['diagnose.nrf24WrongPin.title'],
      explain: (p) => m['diagnose.nrf24WrongPin.explain'](p as never),
      fix: (p) => m['diagnose.nrf24WrongPin.fix'](p as never),
    },
    hc05RxdVoltage: {
      title: m['diagnose.hc05RxdVoltage.title'],
      explain: (p) => m['diagnose.hc05RxdVoltage.explain'](p as never),
      fix: (p) => m['diagnose.hc05RxdVoltage.fix'](p as never),
    },
    bluetoothAtMode: {
      title: m['diagnose.bluetoothAtMode.title'],
      explain: (p) => m['diagnose.bluetoothAtMode.explain'](p as never),
      fix: (p) => m['diagnose.bluetoothAtMode.fix'](p as never),
    },
    moduleBaud: {
      title: m['diagnose.moduleBaud.title'],
      explain: (p) => m['diagnose.moduleBaud.explain'](p as never),
      fix: (p) => m['diagnose.moduleBaud.fix'](p as never),
    },
    radioChannel: {
      title: m['diagnose.radioChannel.title'],
      explain: (p) => m['diagnose.radioChannel.explain'](p as never),
      fix: (p) => m['diagnose.radioChannel.fix'](p as never),
    },
    radioAddress: {
      title: m['diagnose.radioAddress.title'],
      explain: (p) => m['diagnose.radioAddress.explain'](p as never),
      fix: (p) => m['diagnose.radioAddress.fix'](p as never),
    },
    radioDataRate: {
      title: m['diagnose.radioDataRate.title'],
      explain: (p) => m['diagnose.radioDataRate.explain'](p as never),
      fix: (p) => m['diagnose.radioDataRate.fix'](p as never),
    },
    radioPayloadSize: {
      title: m['diagnose.radioPayloadSize.title'],
      explain: (p) => m['diagnose.radioPayloadSize.explain'](p as never),
      fix: (p) => m['diagnose.radioPayloadSize.fix'](p as never),
    },
    radioNotListening: {
      title: m['diagnose.radioNotListening.title'],
      explain: (p) => m['diagnose.radioNotListening.explain'](p as never),
      fix: (p) => m['diagnose.radioNotListening.fix'](p as never),
    },
    bluetoothPairName: {
      title: m['diagnose.bluetoothPairName.title'],
      explain: (p) => m['diagnose.bluetoothPairName.explain'](p as never),
      fix: (p) => m['diagnose.bluetoothPairName.fix'](p as never),
    },
    bluetoothRole: {
      title: m['diagnose.bluetoothRole.title'],
      explain: (p) => m['diagnose.bluetoothRole.explain'](p as never),
      fix: (p) => m['diagnose.bluetoothRole.fix'](p as never),
    },
    radioNoReceiver: {
      title: m['diagnose.radioNoReceiver.title'],
      explain: (p) => m['diagnose.radioNoReceiver.explain'](p as never),
      fix: (p) => m['diagnose.radioNoReceiver.fix'](p as never),
    },
    radioRxFull: {
      title: m['diagnose.radioRxFull.title'],
      explain: (p) => m['diagnose.radioRxFull.explain'](p as never),
      fix: (p) => m['diagnose.radioRxFull.fix'](p as never),
    },
    dfplayerNoCard: {
      title: m['diagnose.dfplayerNoCard.title'],
      explain: (p) => m['diagnose.dfplayerNoCard.explain'](p as never),
      fix: (p) => m['diagnose.dfplayerNoCard.fix'](p as never),
    },
    nrf24NoCapacitor: {
      title: m['diagnose.nrf24NoCapacitor.title'],
      explain: (p) => m['diagnose.nrf24NoCapacitor.explain'](p as never),
      fix: (p) => m['diagnose.nrf24NoCapacitor.fix'](p as never),
    },
    dfplayerNoResistor: {
      title: m['diagnose.dfplayerNoResistor.title'],
      explain: (p) => m['diagnose.dfplayerNoResistor.explain'](p as never),
      fix: (p) => m['diagnose.dfplayerNoResistor.fix'](p as never),
    },
    // #285 433 MHz, Bluetooth and LoRa modules
    radioFrequencyMismatch: {
      title: m['diagnose.radioFrequencyMismatch.title'],
      explain: (p) => m['diagnose.radioFrequencyMismatch.explain'](p as never),
      fix: (p) => m['diagnose.radioFrequencyMismatch.fix'](p as never),
    },
    loraSpreadingFactorMismatch: {
      title: m['diagnose.loraSpreadingFactorMismatch.title'],
      explain: (p) => m['diagnose.loraSpreadingFactorMismatch.explain'](p as never),
      fix: (p) => m['diagnose.loraSpreadingFactorMismatch.fix'](p as never),
    },
    loraBandwidthMismatch: {
      title: m['diagnose.loraBandwidthMismatch.title'],
      explain: (p) => m['diagnose.loraBandwidthMismatch.explain'](p as never),
      fix: (p) => m['diagnose.loraBandwidthMismatch.fix'](p as never),
    },
    loraSyncWordMismatch: {
      title: m['diagnose.loraSyncWordMismatch.title'],
      explain: (p) => m['diagnose.loraSyncWordMismatch.explain'](p as never),
      fix: (p) => m['diagnose.loraSyncWordMismatch.fix'](p as never),
    },
    ask433LowSupply: {
      title: m['diagnose.ask433LowSupply.title'],
      explain: (p) => m['diagnose.ask433LowSupply.explain'](p as never),
      fix: (p) => m['diagnose.ask433LowSupply.fix'](p as never),
    },
    ask433DataPin: {
      title: m['diagnose.ask433DataPin.title'],
      explain: (p) => m['diagnose.ask433DataPin.explain'](p as never),
      fix: (p) => m['diagnose.ask433DataPin.fix'](p as never),
    },
    ask433SpeedMismatch: {
      title: m['diagnose.ask433SpeedMismatch.title'],
      explain: (p) => m['diagnose.ask433SpeedMismatch.explain'](p as never),
      fix: (p) => m['diagnose.ask433SpeedMismatch.fix'](p as never),
    },
    ask433NoCommonGround: {
      title: m['diagnose.ask433NoCommonGround.title'],
      explain: (p) => m['diagnose.ask433NoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.ask433NoCommonGround.fix'](p as never),
    },
    // #283 liquid, weather, sound and other sensors
    fingerprintNoReply: {
      title: m['diagnose.fingerprintNoReply.title'],
      explain: (p) => m['diagnose.fingerprintNoReply.explain'](p as never),
      fix: (p) => m['diagnose.fingerprintNoReply.fix'](p as never),
    },
    ov7670NotFound: {
      title: m['diagnose.ov7670NotFound.title'],
      explain: (p) => m['diagnose.ov7670NotFound.explain'](p as never),
      fix: (p) => m['diagnose.ov7670NotFound.fix'](p as never),
    },
    ov7670Pins: {
      title: m['diagnose.ov7670Pins.title'],
      explain: (p) => m['diagnose.ov7670Pins.explain'](p as never),
      fix: (p) => m['diagnose.ov7670Pins.fix'](p as never),
    },
    hx711NotFound: {
      title: m['diagnose.hx711NotFound.title'],
      explain: (p) => m['diagnose.hx711NotFound.explain'](p as never),
      fix: (p) => m['diagnose.hx711NotFound.fix'](p as never),
    },
    hx711Swapped: {
      title: m['diagnose.hx711Swapped.title'],
      explain: m['diagnose.hx711Swapped.explain'],
      fix: m['diagnose.hx711Swapped.fix'],
    },
    hx711NoCommonGround: {
      title: m['diagnose.hx711NoCommonGround.title'],
      explain: (p) => m['diagnose.hx711NoCommonGround.explain'](p as never),
      fix: m['diagnose.hx711NoCommonGround.fix'],
    },
    oneWireNoPullup: {
      title: m['diagnose.oneWireNoPullup.title'],
      explain: (p) => m['diagnose.oneWireNoPullup.explain'](p as never),
      fix: (p) => m['diagnose.oneWireNoPullup.fix'](p as never),
    },
    oneWireNoCommonGround: {
      title: m['diagnose.oneWireNoCommonGround.title'],
      explain: (p) => m['diagnose.oneWireNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.oneWireNoCommonGround.fix'](p as never),
    },
    oneWireNotFound: {
      title: m['diagnose.oneWireNotFound.title'],
      explain: (p) => m['diagnose.oneWireNotFound.explain'](p as never),
      fix: (p) => m['diagnose.oneWireNotFound.fix'](p as never),
    },
    max6675NoCommonGround: {
      title: m['diagnose.max6675NoCommonGround.title'],
      explain: (p) => m['diagnose.max6675NoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.max6675NoCommonGround.fix'](p as never),
    },
    max6675NotFound: {
      title: m['diagnose.max6675NotFound.title'],
      explain: (p) => m['diagnose.max6675NotFound.explain'](p as never),
      fix: (p) => m['diagnose.max6675NotFound.fix'](p as never),
    },
    // #281 body, temperature and air sensors
    uartSensorTxToTx: {
      title: m['diagnose.uartSensorTxToTx.title'],
      explain: (p) => m['diagnose.uartSensorTxToTx.explain'](p as never),
      fix: m['diagnose.uartSensorTxToTx.fix'],
    },
    uartSensorNoCommonGround: {
      title: m['diagnose.uartSensorNoCommonGround.title'],
      explain: (p) => m['diagnose.uartSensorNoCommonGround.explain'](p as never),
      fix: m['diagnose.uartSensorNoCommonGround.fix'],
    },
    uartSensorNoAnswer: {
      title: m['diagnose.uartSensorNoAnswer.title'],
      explain: (p) => m['diagnose.uartSensorNoAnswer.explain'](p as never),
      fix: m['diagnose.uartSensorNoAnswer.fix'],
    },
    max31865NotFound: {
      title: m['diagnose.max31865NotFound.title'],
      explain: (p) => m['diagnose.max31865NotFound.explain'](p as never),
      fix: m['diagnose.max31865NotFound.fix'],
    },
    loadCellMiswired: {
      title: m['diagnose.loadCellMiswired.title'],
      explain: m['diagnose.loadCellMiswired.explain'],
      fix: m['diagnose.loadCellMiswired.fix'],
    },
    // #248
    sdModuleLowSupply: {
      title: m['diagnose.sdModuleLowSupply.title'],
      explain: (p) => m['diagnose.sdModuleLowSupply.explain'](p as never),
      fix: m['diagnose.sdModuleLowSupply.fix'],
    },
    // #286 wired and network comms modules
    simBrownOut: {
      title: m['diagnose.simBrownOut.title'],
      explain: (p) => m['diagnose.simBrownOut.explain'](p as never),
      fix: m['diagnose.simBrownOut.fix'],
    },
    pn532InterfaceMismatch: {
      title: m['diagnose.pn532InterfaceMismatch.title'],
      explain: (p) => m['diagnose.pn532InterfaceMismatch.explain'](p as never),
      fix: (p) => m['diagnose.pn532InterfaceMismatch.fix'](p as never),
    },
    ethernetNoCable: {
      title: m['diagnose.ethernetNoCable.title'],
      explain: (p) => m['diagnose.ethernetNoCable.explain'](p as never),
      fix: m['diagnose.ethernetNoCable.fix'],
    },
    stepperCoilSplit: {
      title: m['diagnose.stepperCoilSplit.title'],
      explain: (p) => m['diagnose.stepperCoilSplit.explain'](p as never),
      fix: (p) => m['diagnose.stepperCoilSplit.fix'](p as never),
    },
    keypadLineUnwired: {
      title: m['diagnose.keypadLineUnwired.title'],
      explain: (p) => m['diagnose.keypadLineUnwired.explain'](p as never),
      fix: m['diagnose.keypadLineUnwired.fix'],
    },
    gateFloating: {
      title: m['diagnose.gateFloating.title'],
      explain: (p) => m['diagnose.gateFloating.explain'](p as never),
      fix: m['diagnose.gateFloating.fix'],
    },
    encoderNotOnPins: {
      title: m['diagnose.encoderNotOnPins.title'],
      explain: (p) => m['diagnose.encoderNotOnPins.explain'](p as never),
      fix: m['diagnose.encoderNotOnPins.fix'],
    },
    // #241
    gpsTxToTx: {
      title: m['diagnose.gpsTxToTx.title'],
      explain: (p) => m['diagnose.gpsTxToTx.explain'](p as never),
      fix: (p) => m['diagnose.gpsTxToTx.fix'](p as never),
    },
    gpsNoCommonGround: {
      title: m['diagnose.gpsNoCommonGround.title'],
      explain: (p) => m['diagnose.gpsNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.gpsNoCommonGround.fix'](p as never),
    },
    gpsBaudMismatch: {
      title: m['diagnose.gpsBaudMismatch.title'],
      explain: (p) => m['diagnose.gpsBaudMismatch.explain'](p as never),
      fix: (p) => m['diagnose.gpsBaudMismatch.fix'](p as never),
    },
    rtcOnBattery: {
      title: m['diagnose.rtcOnBattery.title'],
      explain: (p) => m['diagnose.rtcOnBattery.explain'](p as never),
      fix: (p) => m['diagnose.rtcOnBattery.fix'](p as never),
    },
    switchCommonUnwired: {
      title: m['diagnose.switchCommonUnwired.title'],
      explain: (p) => m['diagnose.switchCommonUnwired.explain'](p as never),
      fix: m['diagnose.switchCommonUnwired.fix'],
    },
    emergencyStopBypassed: {
      title: m['diagnose.emergencyStopBypassed.title'],
      explain: (p) => m['diagnose.emergencyStopBypassed.explain'](p as never),
      fix: m['diagnose.emergencyStopBypassed.fix'],
    },
    encoderNoCommonGround: {
      title: m['diagnose.encoderNoCommonGround.title'],
      explain: (p) => m['diagnose.encoderNoCommonGround.explain'](p as never),
      fix: m['diagnose.encoderNoCommonGround.fix'],
    },
    stepperPhaseOrder: {
      title: m['diagnose.stepperPhaseOrder.title'],
      explain: (p) => m['diagnose.stepperPhaseOrder.explain'](p as never),
      fix: (p) => m['diagnose.stepperPhaseOrder.fix'](p as never),
    },
    servoDriverNoPower: {
      title: m['diagnose.servoDriverNoPower.title'],
      explain: (p) => m['diagnose.servoDriverNoPower.explain'](p as never),
      fix: (p) => m['diagnose.servoDriverNoPower.fix'](p as never),
    },
    // #280 Shields
    motorDriverNoSupply: {
      title: m['diagnose.motorDriverNoSupply.title'],
      explain: (p) => m['diagnose.motorDriverNoSupply.explain'](p as never),
      fix: m['diagnose.motorDriverNoSupply.fix'],
    },
    motorNoCommonGround: {
      title: m['diagnose.motorNoCommonGround.title'],
      explain: (p) => m['diagnose.motorNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.motorNoCommonGround.fix'](p as never),
    },
    chipSwitchedOff: {
      title: m['diagnose.chipSwitchedOff.title'],
      explain: (p) => m['diagnose.chipSwitchedOff.explain'](p as never),
      fix: (p) => m['diagnose.chipSwitchedOff.fix'](p as never),
    },
    shiftRegisterHeldClear: {
      title: m['diagnose.shiftRegisterHeldClear.title'],
      explain: (p) => m['diagnose.shiftRegisterHeldClear.explain'](p as never),
      fix: (p) => m['diagnose.shiftRegisterHeldClear.fix'](p as never),
    },
    shiftChainWrongPin: {
      title: m['diagnose.shiftChainWrongPin.title'],
      explain: (p) => m['diagnose.shiftChainWrongPin.explain'](p as never),
      fix: (p) => m['diagnose.shiftChainWrongPin.fix'](p as never),
    },
    chipNoCommonGround: {
      title: m['diagnose.chipNoCommonGround.title'],
      explain: (p) => m['diagnose.chipNoCommonGround.explain'](p as never),
      fix: (p) => m['diagnose.chipNoCommonGround.fix'](p as never),
    },
    levelShifterSidesSwapped: {
      title: m['diagnose.levelShifterSidesSwapped.title'],
      explain: (p) => m['diagnose.levelShifterSidesSwapped.explain'](p as never),
      fix: (p) => m['diagnose.levelShifterSidesSwapped.fix'](p as never),
    },
    expanderInReset: {
      title: m['diagnose.expanderInReset.title'],
      explain: (p) => m['diagnose.expanderInReset.explain'](p as never),
      fix: (p) => m['diagnose.expanderInReset.fix'](p as never),
    },
    // #279
    chipEnableFloating: {
      title: m['diagnose.chipEnableFloating.title'],
      explain: m['diagnose.chipEnableFloating.explain'],
      fix: m['diagnose.chipEnableFloating.fix'],
    },
    deepSleepNoWake: {
      title: m['diagnose.deepSleepNoWake.title'],
      explain: m['diagnose.deepSleepNoWake.explain'],
      fix: m['diagnose.deepSleepNoWake.fix'],
    },
    logicChipUnpowered: {
      title: m['diagnose.logicChipUnpowered.title'],
      explain: m['diagnose.logicChipUnpowered.explain'],
      fix: m['diagnose.logicChipUnpowered.fix'],
    },
    logicInputFloating: {
      title: m['diagnose.logicInputFloating.title'],
      explain: m['diagnose.logicInputFloating.explain'],
      fix: m['diagnose.logicInputFloating.fix'],
    },
    inductiveNoFlyback: {
      title: m['diagnose.inductiveNoFlyback.title'],
      explain: (p) => m['diagnose.inductiveNoFlyback.explain'](p as never),
      fix: (p) => m['diagnose.inductiveNoFlyback.fix'](p as never),
    },
    noAnalogInputs: {
      title: m['diagnose.noAnalogInputs.title'],
      explain: m['diagnose.noAnalogInputs.explain'],
      fix: m['diagnose.noAnalogInputs.fix'],
    },
    switchedNeutral: {
      title: m['diagnose.switchedNeutral.title'],
      explain: m['diagnose.switchedNeutral.explain'],
      fix: m['diagnose.switchedNeutral.fix'],
    },
    swappedLiveNeutral: {
      title: m['diagnose.swappedLiveNeutral.title'],
      explain: m['diagnose.swappedLiveNeutral.explain'],
      fix: m['diagnose.swappedLiveNeutral.fix'],
    },
    chipUnpowered: {
      title: m['diagnose.chipUnpowered.title'],
      explain: (p) => m['diagnose.chipUnpowered.explain'](p as never),
      fix: (p) => m['diagnose.chipUnpowered.fix'](p as never),
    },
    chipNoAvcc: {
      title: m['diagnose.chipNoAvcc.title'],
      explain: (p) => m['diagnose.chipNoAvcc.explain'](p as never),
      fix: (p) => m['diagnose.chipNoAvcc.fix'](p as never),
    },
    chipResetFloating: {
      title: m['diagnose.chipResetFloating.title'],
      explain: (p) => m['diagnose.chipResetFloating.explain'](p as never),
      fix: (p) => m['diagnose.chipResetFloating.fix'](p as never),
    },
    chipNoCrystal: {
      title: m['diagnose.chipNoCrystal.title'],
      explain: (p) => m['diagnose.chipNoCrystal.explain'](p as never),
      fix: (p) => m['diagnose.chipNoCrystal.fix'](p as never),
    },
    chipNoLoadCaps: {
      title: m['diagnose.chipNoLoadCaps.title'],
      explain: (p) => m['diagnose.chipNoLoadCaps.explain'](p as never),
      fix: (p) => m['diagnose.chipNoLoadCaps.fix'](p as never),
    },
    chipCrystalOutOfRange: {
      title: m['diagnose.chipCrystalOutOfRange.title'],
      explain: (p) => m['diagnose.chipCrystalOutOfRange.explain'](p as never),
      fix: (p) => m['diagnose.chipCrystalOutOfRange.fix'](p as never),
    },
    pierceNoFeedback: {
      title: m['diagnose.pierceNoFeedback.title'],
      explain: (p) => m['diagnose.pierceNoFeedback.explain'](p as never),
      fix: (p) => m['diagnose.pierceNoFeedback.fix'](p as never),
    },
    pierceNoLoadCaps: {
      title: m['diagnose.pierceNoLoadCaps.title'],
      explain: (p) => m['diagnose.pierceNoLoadCaps.explain'](p as never),
      fix: (p) => m['diagnose.pierceNoLoadCaps.fix'](p as never),
    },
  };

  function nameOf(id: string | undefined): string {
    const component = editor.circuit.components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : '';
  }

  function words(d: Diagnosis) {
    const name = nameOf(d.components[0]);
    const other = nameOf(d.components[1]);
    const pins = d.pins
      .map((p) => {
        const c = editor.circuit.components.find((x) => x.id === p.componentId);
        return c ? pinName(c.definitionId, p.pinId) : p.pinId;
      })
      .join(', ');
    const text = TEXT[d.rule];
    const all: Words = { ...d.data, name, pins, other };
    return {
      title: text.title(),
      explain: text.explain(all),
      fix: text.fix(all),
    };
  }
</script>

<section class="diagnostics" aria-labelledby="diagnostics-heading" data-testid="diagnostics-panel">
  <h2 id="diagnostics-heading" tabindex="-1" bind:this={heading}>{m['diagnose.title']()}</h2>
  {#if results.length === 0}
    <p class="ok" role="status" data-testid="diagnostics-none">
      <span aria-hidden="true">✓</span>
      {m['diagnose.none']()}
    </p>
  {:else}
    <p role="status" data-testid="diagnostics-count">
      {m['diagnose.found']({ count: results.length })}
    </p>
    <ol>
      {#each results as d (d.id)}
        {@const w = words(d)}
        <li data-testid="diagnosis" data-rule={d.rule} data-components={d.components.join(' ')}>
          <h3><span aria-hidden="true">⚠</span> {w.title}</h3>
          <p>{w.explain}</p>
          <p class="fix"><strong>{m['diagnose.fixLabel']()}</strong> {w.fix}</p>
          {#if d.components.length > 0}
            <button type="button" onclick={() => diagnostics.highlight([d])}>
              {m['diagnose.show']()}
            </button>
          {/if}
        </li>
      {/each}
    </ol>
  {/if}
  <button type="button" data-testid="diagnostics-close" onclick={() => diagnostics.close()}>
    {m['diagnose.close']()}
  </button>
</section>

<style>
  .diagnostics {
    display: grid;
    gap: var(--space-2);
    padding-bottom: var(--space-4);
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h2:focus {
    outline: none;
  }

  h3 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  p {
    margin: 0;
  }

  .ok {
    font-weight: 600;
    color: var(--color-success);
  }

  ol {
    display: grid;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    gap: var(--space-1);
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-focus);
    background: var(--color-surface-2);
  }

  button {
    justify-self: start;
  }
</style>
