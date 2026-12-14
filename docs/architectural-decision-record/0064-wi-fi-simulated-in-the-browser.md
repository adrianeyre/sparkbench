---
status: accepted
---

# Wi-Fi is a pretend network inside the browser

The ESP32-style and NodeMCU-style boards are used for Internet-of-Things builds, so Programs need `WiFi` and `HTTPClient`. Sparkbench is static and runs only in the browser ([ADR-0001](0001-static-client-only.md)), and has no tracking ([ADR-0020](0020-no-analytics-in-v1.md)), so no request ever leaves the browser. `WiFi.begin` joins a pretend network, and HTTP requests go to a pretend server that is part of the Run. Everything posted appears in a Network monitor panel, like the Serial Monitor, and boards on the same Bench can read back what others posted. The network, like everything else in a Run, starts empty at Run and is gone at Reset.

## Considered options

- **Real HTTP requests from the page.** Rejected: it would break the privacy promise and the offline app, and invite misuse.

## How it is built (#179)

- The pretend network is part of the Run's bus hub. `WiFi.begin` joins it after 2 s of simulated time, and each board gets an address `192.168.4.10`, `.11` … in the order they join.
- The server keeps the last body POSTed to each path and answers 200 with `OK`; a GET answers 200 with that body, or 404. A request takes 50 ms of simulated time, and the board waits for the answer as `pulseIn` does, without blocking the worker.
- Each request goes to the page as a `network` message with the board, method, path, body and status, which the Network monitor lists. The page never makes a request for it: there is no `fetch` in the path.
- `WiFi` and `HTTPClient` are only on boards whose profile lists them: `WiFi.h` and `HTTPClient.h` on the ESP32-style board, `ESP8266WiFi.h` and `ESP8266HTTPClient.h` on the NodeMCU-style board. Including them on another board is a compile error that says which boards have them.
