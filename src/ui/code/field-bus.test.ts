import { describe, expect, it } from 'vitest';
import {
  max485Module,
  mcp2515Can,
  sim800lGsm,
  talksToPhone,
  isRadio,
  w5500Ethernet,
} from '../../model';
import { usesFieldBus } from './field-bus';

/** Which parts offer the Network monitor's bus frames and the pretend phone (#270, #286). */
describe('field bus and phone parts (#286)', () => {
  it('lists the MAX485 and MCP2515 modules as bus parts', () => {
    expect(usesFieldBus(max485Module)).toBe(true);
    expect(usesFieldBus(mcp2515Can)).toBe(true);
    expect(usesFieldBus(w5500Ethernet)).toBe(false);
  });
  it('lets the pretend phone talk to the SIM800L', () => {
    expect(talksToPhone(sim800lGsm)).toBe(true);
    expect(isRadio(sim800lGsm)).toBe(true);
  });
});
