import type { Runtime } from './interpreter';
import { isEsp32 } from './micropython-esp32';
import { arg, defineClass, fn, module, object, type PythonBoard, type PythonHost } from './modules';
import { arity, asNumber } from './operations';
import {
  PyError,
  raise,
  repr,
  toStr,
  type Args,
  type Gen,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * `network` and `urequests` (#226, #228) on the boards with Wi-Fi, against
 * the pretend network (ADR-0064): the same `WiFi` and `HTTPClient` Built-in
 * libraries C's Programs use (`board-libraries.ts`), so joining takes 2 s of
 * simulated time, a request 50 ms, and every request shows in the Network
 * monitor. Nothing leaves the browser.
 */

/** `WiFi.status()` when connected (WL_CONNECTED). */
const WL_CONNECTED = 3;

/** The board's Built-in library objects, numbered as they are made. */
type Objects = { next: number };

/** What the library gives back, waiting (in simulated time) while it says to. */
function* libraryCall(
  host: PythonHost,
  rt: Runtime,
  name: string,
  id: number,
  args: readonly (number | string)[] = [],
): Gen<unknown> {
  for (;;) {
    const result = host.library?.(name, id, args, rt.now());
    if (result !== null && typeof result === 'object' && 'wait' in result) {
      yield* rt.waitUntil((result as { wait: number }).wait);
      continue;
    }
    return result;
  }
}

/**
 * MicroPython's `network.WLAN(network.STA_IF)`: the station interface, which
 * joins the pretend network whatever its name and password.
 */
export function networkModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const esp32 = isEsp32(board);
  // The ESP32 port's status codes, or the Pico W's (CYW43).
  const STAT = esp32
    ? { IDLE: 1000n, CONNECTING: 1001n, GOT_IP: 1010n, NO_AP_FOUND: 201n, WRONG_PASSWORD: 202n }
    : { IDLE: 0n, CONNECTING: 1n, GOT_IP: 3n, NO_AP_FOUND: -2n, WRONG_PASSWORD: -3n };
  const STA_IF = 0n;
  const AP_IF = 1n;
  const call = (method: string, args: readonly (number | string)[] = []) =>
    host.library?.(`WiFiClass.${method}`, 0, args, rt.now());
  const connected = () => call('status') === WL_CONNECTED;

  const WLAN = defineClass(
    'WLAN',
    (a, cls) => {
      const iface = arg(a, 0, 'interface') ?? STA_IF;
      if (iface !== STA_IF)
        raise('ValueError', 'only network.STA_IF is on the pretend network', 'pyValue', {
          name: 'WLAN',
        });
      // The Pico W's interface is on from the start; the ESP32's needs active(True).
      return object(cls, { active: !esp32, joining: false });
    },
    {
      active: (self, a) => {
        const v = arg(a, 0, 'is_active');
        if (v === undefined) return self.state.active as boolean;
        self.state.active = v === true || (typeof v === 'bigint' && v !== 0n);
        if (!self.state.active) {
          self.state.joining = false;
          call('disconnect');
        }
        return null;
      },
      connect: (self, a) => {
        if (!self.state.active)
          // As MicroPython's ESP32 port says.
          raise('OSError', 'Wifi Not Started', 'pyRaise', {
            type: 'OSError',
            message: 'Wifi Not Started',
          });
        const ssid = arg(a, 0, 'ssid');
        const key = arg(a, 1, 'key') ?? a.keywords.get('password');
        call('begin', [
          ssid === undefined || ssid === null ? '' : toStr(ssid),
          key ? toStr(key) : '',
        ]);
        self.state.joining = true;
        return null;
      },
      disconnect: (self) => {
        self.state.joining = false;
        call('disconnect');
        return null;
      },
      isconnected: (self) => Boolean(self.state.active) && connected(),
      status: (self, a) => {
        const param = arg(a, 0, 'param');
        if (param === 'rssi') return BigInt(Number(call('RSSI') ?? 0));
        if (param !== undefined)
          raise('ValueError', `unknown status param ${toStr(param)}`, 'pyValue', {
            name: 'status',
          });
        if (self.state.active && connected()) return STAT.GOT_IP;
        return self.state.joining ? STAT.CONNECTING : STAT.IDLE;
      },
      ifconfig: () => {
        const ip = String(call('localIP') ?? '0.0.0.0');
        const on = ip !== '0.0.0.0';
        return {
          kind: 'tuple',
          items: [
            ip,
            '255.255.255.0',
            on ? '192.168.4.1' : '0.0.0.0',
            on ? '192.168.4.1' : '0.0.0.0',
          ],
        };
      },
      config: (_self, a) => {
        const key = arity('config', a, 1)[0];
        if (key === 'essid' || key === 'ssid') return String(call('SSID') ?? '');
        if (key === 'mac') return { kind: 'bytes', data: '\x24\x0a\xc4\x00\x00\x01' };
        if (key === 'hostname') return esp32 ? 'esp32' : 'PicoW';
        return raise('ValueError', `unknown config param ${toStr(key ?? null)}`, 'pyValue', {
          name: 'config',
        });
      },
    },
  );
  return module('network', {
    WLAN,
    STA_IF,
    AP_IF,
    STAT_IDLE: STAT.IDLE,
    STAT_CONNECTING: STAT.CONNECTING,
    STAT_GOT_IP: STAT.GOT_IP,
    STAT_NO_AP_FOUND: STAT.NO_AP_FOUND,
    STAT_WRONG_PASSWORD: STAT.WRONG_PASSWORD,
  });
}

// ---- urequests ------------------------------------------------------------------

/** A JSON object from `Response.json()`: read it like a dict (`data['t']`, `get`, `keys`). */
/** Made on first use: `defineClass` comes from `modules.ts`, which imports this file. */
const once = (make: () => PyClass) => {
  let made: PyClass | null = null;
  return () => (made ??= make());
};

const JsonObject = once(() =>
  defineClass(
    'dict',
    () => raise('TypeError', "dict can't be made here", 'pyType', { operation: 'dict' }),
    {
      get: (self, a) => {
        const [key, fallback] = arity('get', a, 1, 2);
        const map = self.state.map as Map<string, Value>;
        return typeof key === 'string' && map.has(key) ? map.get(key)! : (fallback ?? null);
      },
      keys: (self) => ({ kind: 'list', items: [...(self.state.map as Map<string, Value>).keys()] }),
      values: (self) => ({
        kind: 'list',
        items: [...(self.state.map as Map<string, Value>).values()],
      }),
      items: (self) => ({
        kind: 'list',
        items: [...(self.state.map as Map<string, Value>)].map(([k, v]): Value => ({
          kind: 'tuple',
          items: [k, v],
        })),
      }),
    },
    {
      items: {
        get: (self, key) => {
          const map = self.state.map as Map<string, Value>;
          if (typeof key !== 'string' || !map.has(key))
            return raise('KeyError', repr(key), 'pyRaise', {
              type: 'KeyError',
              message: repr(key),
            });
          return map.get(key)!;
        },
        length: (self) => (self.state.map as Map<string, Value>).size,
        values: (self) => [...(self.state.map as Map<string, Value>).keys()],
      },
      repr: (self) =>
        `{${[...(self.state.map as Map<string, Value>)]
          .map(([k, v]) => `${repr(k)}: ${repr(v)}`)
          .join(', ')}}`,
    },
  ),
);

/** Parsed JSON as Python values: objects become read-only dicts. */
export function fromJson(v: unknown): Value {
  if (v === null) return null;
  if (typeof v === 'boolean' || typeof v === 'string') return v;
  if (typeof v === 'number') return Number.isInteger(v) ? BigInt(v) : v;
  if (Array.isArray(v)) return { kind: 'list', items: v.map(fromJson) };
  const map = new Map<string, Value>();
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) map.set(k, fromJson(x));
  return object(JsonObject(), { map });
}

/** A read-only dict of Python values, as a driver returns one (`get_accel_data()`, #239). */
export function readOnlyDict(entries: readonly (readonly [string, Value])[]): Value {
  return object(JsonObject(), { map: new Map(entries) });
}

/** A Python value as JSON text (`urequests.post(url, json=…)`). */
export function toJson(v: Value): string {
  const plain = (x: Value): unknown => {
    if (x === null || typeof x === 'boolean' || typeof x === 'string') return x;
    if (typeof x === 'bigint') return Number(x);
    if (typeof x === 'number') return x;
    if (x.kind === 'list' || x.kind === 'tuple') return x.items.map(plain);
    if (x.kind === 'object' && x.cls === JsonObject())
      return Object.fromEntries(
        [...(x.state.map as Map<string, Value>)].map(([k, y]) => [k, plain(y)]),
      );
    return raise('TypeError', `can't send ${x.kind} as JSON`, 'pyType', { operation: 'json' });
  };
  return JSON.stringify(plain(v));
}

/** The response's text, as `Response.text` gives it. */
const textOf = (self: PyObject) => self.state.text as string;

const Response = once(() =>
  defineClass(
    'Response',
    () => raise('TypeError', "Response can't be made here", 'pyType', { operation: 'Response' }),
    {
      json: (self) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(textOf(self));
        } catch {
          return raise('ValueError', 'syntax error in JSON', 'pyRaise', {
            type: 'ValueError',
            message: 'syntax error in JSON',
          });
        }
        return fromJson(parsed);
      },
      close: () => null,
    },
    {
      properties: {
        status_code: { get: (self) => BigInt(self.state.status as number) },
        text: { get: textOf },
        content: { get: (self) => ({ kind: 'bytes', data: utf8(textOf(self)) }) },
        reason: {
          get: (self) => ({
            kind: 'bytes',
            data: (self.state.status as number) === 200 ? 'OK' : 'Not Found',
          }),
        },
      },
    },
  ),
);

/** One byte per character of the UTF-8 encoding. */
const utf8 = (text: string) => String.fromCharCode(...new TextEncoder().encode(text));

/** The request body from `data=` (str or bytes) or `json=`. */
function bodyOf(a: Args): string {
  const json = a.keywords.get('json');
  if (json !== undefined && json !== null) return toJson(json);
  const data = arg(a, 1, 'data');
  if (data === undefined || data === null) return '';
  if (typeof data === 'string') return data;
  if (typeof data === 'object' && data.kind === 'bytes')
    return new TextDecoder().decode(Uint8Array.from(data.data, (c) => c.charCodeAt(0)));
  if (typeof data === 'bigint' || typeof data === 'number') return toStr(data);
  return raise('TypeError', 'data must be str or bytes', 'pyType', { operation: 'data' });
}

/**
 * `urequests` (also importable as `requests`): `get` and `post` to the
 * pretend server, each giving a Response with `status_code`, `text`,
 * `content`, `json()` and `close()`. Without Wi-Fi a request raises OSError,
 * as on a board.
 */
export function requestsModule(
  name: string,
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  // MicroPython can't look the server up without Wi-Fi: -202 on the ESP32 port, -2 on the Pico W.
  const noNetwork = isEsp32(board) ? -202 : -2;
  function* request(method: 'GET' | 'POST', a: Args): Gen<Value> {
    const url = arg(a, 0, 'url');
    if (typeof url !== 'string')
      return raise('TypeError', `${method.toLowerCase()} needs a URL`, 'pyType', {
        operation: method.toLowerCase(),
      });
    const timeout = a.keywords.get('timeout');
    if (timeout !== undefined && timeout !== null) asNumber(timeout, 'timeout');
    const body = method === 'POST' ? bodyOf(a) : '';
    const id = objects.next++;
    yield* libraryCall(host, rt, 'HTTPClient.begin', id, [url]);
    const status = Number(
      yield* libraryCall(host, rt, `HTTPClient.${method}`, id, method === 'POST' ? [body] : []),
    );
    if (!(status > 0)) {
      throw new PyError({
        kind: 'exception',
        type: 'OSError',
        args: [BigInt(noNetwork)],
        report: { code: 'pyNetwork', data: { errno: noNetwork } },
      });
    }
    const text = String(host.library?.('HTTPClient.getString', id, [], rt.now()) ?? '');
    host.library?.('HTTPClient.end', id, [], rt.now());
    return object(Response(), { status, text });
  }
  return module(name, {
    get: fn('get', (a) => request('GET', a)),
    post: fn('post', (a) => request('POST', a)),
  });
}
