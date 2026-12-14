# Python subset

Boards that run Python (ADR-0061) take a small part of the Python language, the same on every board, and a fixed set of modules that depends on the board. The Pico-style, Pico W-style, ESP32-style and ESP32-S3-style boards run MicroPython-style modules and can also run C ([the C subset](microcontroller-c-subset.md)): pick the language in the code panel. They share one module list (`machine`, `time`, `dht`, `ssd1306`, `neopixel`, and the clock, GPS and RFID modules); the boards with Wi-Fi also have `network`, `urequests` and `requests`.

Anything outside the subset gives an error before the Run that names the feature and its line, for example "Line 3: a class definition (class) is not supported on this board."

## Your Program

A Python Program runs once from the top when the board starts. Put the part that repeats in a `while True:` loop and wait with `time.sleep`:

```python
from machine import Pin
import time

led = Pin(25, Pin.OUT)

while True:
    led.toggle()
    time.sleep(0.5)
```

When the Program reaches its end it stops; the pins keep their last values. `print(...)` writes a line to the Serial monitor, which then becomes the board's REPL (see below).

Indent blocks with spaces (4 is usual). Tabs count as moving to the next multiple of 8, as in Python.

## Programs of several files

A Program can have more than one file (ADR-0083, #224). Its first file, `main.py`, runs when the board starts; add more files with **New file** above the editor, and **Rename** or **Delete** them there. Each other file is a module of the Program, imported by its name:

```python
# main.py
import blinker
from blinker import blink

blink(25, 3)
print(blinker.count)
```

```python
# blinker.py
from machine import Pin
import time

count = 0

def blink(pin, times):
    global count
    led = Pin(pin, Pin.OUT)
    for _ in range(times):
        led.toggle()
        time.sleep(0.25)
        count += 1
```

- `import mylib` runs `mylib.py` once, the first time, and gives its module; `from mylib import x` gives its `x`. Importing it again gives the same module.
- Each file has its own global names: a function finds the globals of the file it was written in, and `global` means that file's globals.
- A file can't have the name of one of the board's modules (`time.py`, say), since `import time` means the board's.
- Errors name the file and its line, for example "mylib.py, line 3: name x isn't defined". Choosing one in the Problems list opens that file at the line, and the Flow chart and the running line follow whichever file is running: a function in a module has its chart under the module's name (`mylib.blink`).
- A Program with only `main.py` is saved exactly as before, so its share link is no longer than it was.

## The REPL

When the Program ends, or stops with an error, the Run goes on and the board's Serial monitor becomes its REPL (read, evaluate, print, loop), as on a real MicroPython board after `main.py`. It shows `>>> `; type a line of Python and press **Send**:

```
>>> count
3
>>> blink(25, 2)
>>> x = 6 * 7
>>> x
42
```

- Lines run in the Program's global names, the ones `main.py` made, so you can read and change its variables, call its functions and use its modules.
- An expression shows its value, as `repr` would write it (`'hi'`, not `hi`). `None` shows nothing.
- A line ending in `:` starts a block (`for`, `if`, `def` …). Each further line shows `... `; send an empty line to run the block.
- An error is printed as Python's traceback is, naming the file and line (`<stdin>` for what you typed), and the REPL carries on: it doesn't stop the Run or show in the Problems list.
- `help()` says how to use it and lists the board's modules and the Program's; `help(x)` lists what a module or value has.
- A command can use time too: `time.sleep(1)` waits a simulated second, and Pins change as they would in the Program.
- There is no Ctrl+C: a command that never ends (`while True:`) runs until you Reset or stop the Run. Lines typed meanwhile wait their turn.

## Language

| Part                     | What you can use                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Values                   | Whole numbers (any size), floats, `True`/`False`, `None`, strings, bytes (`b'F'`), lists, tuples, `range` |
| Strings                  | `'…'`, `"…"`, `'''…'''`, raw `r'…'`, f-strings `f"{x:>5.2f}"` with `!r`/`!s` and format specs, `%` formatting |
| Operators                | `+ - * / // % **`, `& \| ^ ~ << >>`, `== != < <= > >=` (chained, `1 < x < 5`), `in`, `not in`, `is`, `is not`, `and`, `or`, `not`, `x if c else y` |
| Assignment               | `x = 1`, `a, b = b, a`, `x += 1` (and the other operators), `items[i] = v`, `a = b = 0`                     |
| Indexing                 | `s[i]`, negative indexes, slices `s[1:3]`, `s[::-1]` on strings, bytes, lists and tuples                   |
| Statements               | `if`/`elif`/`else`, `while`, `for … in …`, `break`, `continue`, `pass`, `return`, `global`, `assert`       |
| Functions                | `def f(a, b=2):`, keyword arguments `f(b=3)`, recursion up to 64 calls deep, functions inside functions    |
| Errors                   | `try`/`except`/`except E as e`/`else`/`finally`, `raise ValueError("…")`, bare `raise`                     |
| Imports                  | `import time`, `import machine as m`, `from machine import Pin, ADC`, dotted names `from luma.oled.device import ssd1306`, `from microbit import *` — only the board's modules |
| `with`                   | `with canvas(device) as draw:`, `with SMBus(1) as bus:` — on objects that are context managers (`__enter__`/`__exit__`) |

Built-in functions: `print` (with `sep=` and `end=`), `len`, `range`, `int`, `float`, `str`, `repr`, `bool`, `abs`, `min`, `max`, `sum`, `round`, `divmod`, `pow`, `chr`, `ord`, `hex`, `bin`, `list`, `tuple`, `bytes`, `bytearray`, `enumerate`, `zip`, `sorted`, `reversed`, `isinstance`.

`bytearray(n)` (or `bytearray(b'…')`) is a list of byte values here: index it, assign to its items and pass it wherever bytes go. `type()` and `isinstance` see a list.

Methods: strings have `upper`, `lower`, `strip`, `lstrip`, `rstrip`, `split`, `join`, `replace`, `startswith`, `endswith`, `find`, `count`, `format`, `encode`, `isdigit`; bytes have `decode`, `strip`, `startswith`; lists have `append`, `extend`, `insert`, `pop`, `remove`, `index`, `count`, `clear`, `reverse`, `sort`, `copy`.

Exceptions you can catch or raise: `Exception`, `ArithmeticError`, `ZeroDivisionError`, `OverflowError`, `LookupError`, `IndexError`, `KeyError`, `ValueError`, `TypeError`, `NameError`, `AttributeError`, `OSError`, `ImportError`, `RuntimeError`, `NotImplementedError`, `RecursionError`, `AssertionError`, `KeyboardInterrupt`.

## Not supported

| Feature                                        | What to do instead                                             |
| ---------------------------------------------- | -------------------------------------------------------------- |
| `class` of your own                            | Use functions and separate variables, or lists.                |
| `yield` (generators), `async`/`await`          | Use a loop with `time.sleep`.                                  |
| `lambda`                                       | Write a `def`.                                                 |
| Decorators (`@…`)                              | Call the function directly.                                    |
| Dictionaries and sets (`{…}`)                  | Use two lists, or a list of tuples.                            |
| Comprehensions (`[x for x in …]`)              | Use a `for` loop and `append`.                                 |
| `nonlocal`, `del`                              | Use `global`, or assign a new value.                           |
| `*args`, `**kwargs`                            | Name each argument.                                            |
| `else` after `for` or `while`                  | Use a flag variable.                                           |
| `:=`, complex numbers (`2j`)                   | Assign on its own line; use two floats.                        |

Errors during the Run name the line and what went wrong: a name that doesn't exist yet, the wrong type for an operation, the wrong number of arguments, dividing by zero, an index outside a list, a device that doesn't answer (`OSError`), or an exception you raised and didn't catch.

## Time

Each statement takes 1 µs of simulated time, and each turn of a `while` loop one more. After 1,000 statements the rest of the Circuit catches up, so a loop without `sleep` never freezes the Run. `time.sleep` lets the Circuit run on while the Program waits.

## Pico-style board (MicroPython)

Pins are numbered by GPIO: `Pin(15)` is GP15. The on-board LED is GP25 (also `Pin("LED")`). The board works at 3.3 V.

| Module    | What it has                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `machine` | `Pin(n, Pin.OUT)` / `Pin(n, Pin.IN, Pin.PULL_UP)` (also `PULL_DOWN`): `value()`, `value(v)`, `on()`, `off()`, `high()`, `low()`, `toggle()`, `init(...)`, and `pin()` to read |
|           | `ADC(26)` (or 27, 28, or a `Pin`): `read_u16()` gives 0–65535 for 0–3.3 V (from the 12-bit converter, as on the real board)                       |
|           | `PWM(Pin(n))` (or `PWM(Pin(n), freq=50, duty_ns=1500000)`): `freq(hz)`, `duty_u16(0…65535)`, `duty_ns(ns)` (the high time in nanoseconds, as for a servo or an ESC: 1000000 is 1 ms), `deinit()`; 1 kHz unless you set it |
|           | `UART(0, baudrate=9600)` on GP0 (TX) / GP1 (RX), `UART(1, …)` on GP4 / GP5: `write(b'…')`, `any()`, `read()`, `read(n)`, `readline()`, `init(...)` |
|           | `I2C(0, scl=Pin(5), sda=Pin(4))`, `SoftI2C(…)`: `scan()`, `writeto`, `readfrom`, `readfrom_into` (a list), `writeto_mem`, `readfrom_mem` (both take `addrsize=8` or `16`, for memory chips such as the 24LC256 EEPROM) |
|           | `pin.irq(handler, trigger)`: `handler(pin)` at each edge; `trigger` is `Pin.IRQ_RISING`, `Pin.IRQ_FALLING` or both with `\|` (the default); `irq(None)` stops it |
|           | `Timer()`: `init(mode=Timer.PERIODIC, period=ms, callback=f)` (or `freq=hz`, or `mode=Timer.ONE_SHOT`), `deinit()`; `Timer(mode=…, period=…, callback=…)` starts at once |
|           | `time_pulse_us(pin, level, timeout_us=1000000)`: the length (µs) of the next pulse at `level`, as for an ultrasonic sensor's echo; −2 on a timeout (MicroPython tells apart a pulse that never started, −2, from one that never ended, −1) |
| `time`    | `sleep(s)`, `sleep_ms(ms)`, `sleep_us(us)`, `ticks_ms()`, `ticks_us()`, `ticks_diff(a, b)`, `ticks_add(a, b)`, `time()`                           |
| `math`    | `pi`, `e`, `sin`, `cos`, `tan`, `atan`, `atan2`, `sqrt`, `fabs`, `radians`, `degrees`, `floor`, `ceil` (angles in radians)                       |
| `micropython` | `schedule(f, arg)`: `f(arg)` runs soon, between statements; `const(x)` is `x`; `alloc_emergency_exception_buf(n)` does nothing          |
| `dht`     | `DHT11(Pin(n))`, `DHT22(Pin(n))`: `measure()`, `temperature()`, `humidity()`                                                                     |
| `ssd1306` | `SSD1306_I2C(128, 64, i2c)` (also 128 × 32), `SSD1306_SPI(128, 64, spi, dc, res, cs)` |
| `veml6070` | `VEML6070(i2c, "VEML6070_1_T")` (or `"VEML6070_HALF_T"`, `"VEML6070_2_T"`, `"VEML6070_4_T"`): `uv_raw`, `integration_time`, `get_index(raw)` (`"LOW"` … `"EXTREME"`), `sleep()`, `wake()` |
| `bh1750`  | `BH1750(i2c, addr=0x23)`: `luminance(mode)` gives lux (`BH1750.CONT_HIRES_1`, `CONT_HIRES_2`, `CONT_LOWRES`, `ONCE_HIRES_1`, `ONCE_HIRES_2`, `ONCE_LOWRES`), `on()`, `off()`, `reset()`, `set_mode(mode)` |
| `tcs34725` | `TCS34725(i2c, address=0x29)`: `read(raw=False)` gives `(cct, lux)` or, with `True`, `(r, g, b, c)`; `active(v)`, `integration_time(ms)`, `gain(1/4/16/60)`, `sensor_id()`, `threshold(cycles, min, max)`, `interrupt(v)`; `html_rgb(data)` and `html_hex(data)` |
| `apds9960` | `uAPDS9960(i2c)` (or `APDS9960`): `enableProximitySensor()`, `readProximity()`, `setProximityIntLowThreshold`, `setProximityIntHighThreshold`, `enableLightSensor()`, `readAmbientLight()`, `readRedLight()`, `readGreenLight()`, `readBlueLight()`, `enableGestureSensor()`, `isGestureAvailable()`, `readGesture()`; the directions `APDS9960_DIR_NONE`, `_LEFT`, `_RIGHT`, `_UP`, `_DOWN`, `_NEAR`, `_FAR` are in `apds9960.const` too |
| `ir_rx.nec`, `ir_rx.print_error`, `ir_tx.nec` | IR remotes and IR messages, as micropython_ir: see [IR remotes and IR messages](#ir-remotes-and-ir-messages)          |
| `hx711`   | `HX711(clock_pin, data_pin, gain=128)`: `read()`, `read_average(n)`, `read_lowpass()`, `get_value()`, `get_units()`, `tare(n=15)`, `set_scale(f)`, `set_offset(n)`, `set_time_constant(t)`, `set_gain(g)`, `is_ready()`, `power_down()`, `power_up()` |
| `onewire` | `OneWire(Pin(n))`: `reset(required=False)`, `readbyte()`, `writebyte(b)`, `write(buf)`, `readinto(buf)`, `select_rom(rom)`, `scan()` (a list of 8-byte ROM codes), `crc8(data)`; `OneWireError` |
| `ds18x20` | `DS18X20(ow)`: `scan()`, `convert_temp()` (then wait 750 ms), `read_temp(rom)`, `read_scratch(rom)`, `write_scratch(rom, buf)` |
| `bmp280`  | `BMP280(i2c, addr=0x76)`: `temperature`, `pressure` (Pa), `chip_id`, `normal_measure()`, `force_measure()`, `sleep()`, `reset()`, `in_normal_mode()` |
| `bme280`  | `BME280(i2c=i2c, address=0x76)`: `read_compensated_data()` gives `(°C, Pa, %)`, `values` gives them as text, `sealevel` (hPa), `altitude`, `dew_point` |
| `sht31`   | `SHT31(i2c, addr=0x44)`: `get_temp_humi()` gives `(°C, %)`, `get_status()` |
| `ahtx0`   | `AHT20(i2c)` (or `AHT10`): `temperature`, `relative_humidity`, `status`, `reset()`, `initialize()` |
| `max6675` | `MAX6675(sck=Pin(n), cs=Pin(n), so=Pin(n))`: `read()` (°C, NaN when unplugged), `error()`, `ready()`, `refresh()` |
| `sgp30`   | `SGP30(i2c)`: `iaq_init()`, `iaq_measure()` gives `[eCO2, TVOC]`, `raw_measure()`, `eCO2`, `TVOC`, `H2`, `Ethanol`, `get_iaq_baseline()`, `set_iaq_baseline(eco2, tvoc)`, `set_iaq_humidity(g_m3)` |
| `mlx90614` | `MLX90614(i2c, address=0x5A)`: `read_object_temp()`, `read_ambient_temp()` (°C), and the `object_temp` and `ambient_temp` properties. Its readings are ready 0.25 s after power-up |
| `amg88xx` | `AMG88XX(i2c, address=0x69)`: `refresh()` reads a picture, `sensor[row, col]` is a pixel in whole °C (rows and columns 0–7), `temperature()` the chip's own, `ma_mode(on)`; `width`, `height` |
| `max31865` | `MAX31865(spi, cs, wires=2, rtd_nominal=100, ref_resistor=430)`: `temperature` (°C), `resistance` (Ω), `read_rtd()` (15 bits), `fault` (six flags), `clear_faults()`. Each reading biases the probe and waits for a conversion (about 75 ms) |
| `pms5003` | `PMS5003(uart)`: `read()` waits for the next frame (one a second; `RuntimeError` after 3 s with none) and gives data with `pm_ug_per_m3(size, atmospheric_environment=False)` (size 1.0, 2.5 or 10) and `pm_per_1l_air(size)` (0.3 to 10); `sleep()`, `wake()`, `passive_mode()`, `active_mode()`, `request()` |
| `mhz19`   | `MHZ19(uart)`: `read_co2()` (ppm), `read_temperature()`, `get_data()` then `ppm`, `temp`, `co2status`; `zero_calibration()`, `abc_on()`, `abc_off()`. `RuntimeError` when no answer comes within 500 ms. It reads 400 ppm while it preheats (one minute) |
| `scd4x`   | `SCD4X(i2c, address=0x62)`: `start_periodic_measurement()`, `stop_periodic_measurement()` (waits 500 ms), `start_low_periodic_measurement()`, `reinit()`, `data_ready`, `CO2` (ppm), `temperature` (°C), `relative_humidity` (%). A new reading every 5 seconds |
| `ina219`  | `INA219(shunt_ohms, i2c, max_expected_amps=None, address=0x40)`: `configure(voltage_range, gain)`, `voltage()`, `shunt_voltage()`, `supply_voltage()`, `current()`, `power()`, `sleep()`, `wake()`, `reset()` |
| `max30102` | `MAX30102(i2c=i2c)`: `setup_sensor()`, `check()`, `safe_check(n)`, `available()`, `pop_red_from_storage()`, `pop_ir_from_storage()`, `check_part_id()`, `read_temperature()`, `i2c_address`, and the `set_…` setters |
| `bmp280`  | `BMP280(i2c, addr=0x76, use_case=BMP280_CASE_HANDHELD_DYN)`: `temperature` (°C), `pressure` (Pa), `chip_id`, `use_case(uc)` (`BMP280_CASE_HANDHELD_LOW` … `BMP280_CASE_INDOOR`, `BMP280_CASE_WEATHER`), `oversample(oss)`, `force_measure()`, `normal_measure()`, `sleep()`, `in_normal_mode()`, `in_forced_mode()`, `in_sleep_mode()`, `reset()`, and the `power_mode`, `standby`, `iir`, `spi3w`, `temp_os`, `press_os` properties |
| `bme280`  | `BME280(mode=BME280_OSAMPLE_8, address=0x76, i2c=i2c)`: `values` gives `('21.50C', '1013.25hPa', '45.00%')`; `read_compensated_data()` gives `(°C, Pa, %)`, `read_raw_data()`, `temperature`, `pressure`, `humidity`, `sealevel` (hPa, settable), `altitude` (m) and `dew_point` (°C) |
| `sht31`   | `SHT31(i2c, addr=0x44)`: `get_temp_humi(resolution=R_HIGH, clock_stretch=True, celsius=True)` gives `(temperature, humidity)` |
| `ahtx0`   | `AHT20(i2c, address=0x38)` (or `AHT10`): `temperature`, `relative_humidity`, `status`, `reset()`, `initialize()` |
| `sgp30`   | `SGP30(i2c, address=0x58)` (or `Adafruit_SGP30`): `iaq_init()`, `iaq_measure()` gives `[eCO2, TVOC]`, `raw_measure()`, `get_iaq_baseline()`, `set_iaq_baseline(eco2, tvoc)`, `set_iaq_humidity(g_m3)`, `set_iaq_relative_humidity(celsius, rh)`, and the `eCO2`, `TVOC`, `baseline_eCO2`, `baseline_TVOC`, `H2`, `Ethanol` and `serial` properties |
| `onewire` | `OneWire(Pin(n))`: `reset(required=False)` (`True` when a probe answers; with `required=True`, no answer raises `onewire.OneWireError`), `readbit()`, `readbyte()`, `readinto(buf)`, `write(buf)`, `writebit(b)`, `writebyte(b)`, `select_rom(rom)`, `scan()` (each probe's 8-byte ROM code), `crc8(data)`; `SEARCH_ROM`, `MATCH_ROM`, `SKIP_ROM` |
| `ds18x20` | `DS18X20(ow)`: `scan()`, `convert_temp()` (all probes; wait 750 ms before reading), `read_temp(rom)` (°C), `read_scratch(rom)`, `write_scratch(rom, buf)`, `resolution(rom, bits=None)` |
| `max6675` | `MAX6675(sck, cs, so)` (Pins): `read()` (°C, a new reading every 220 ms, as the driver keeps it), `error()` (1 when the thermocouple is open), `ready()`, `refresh()` |
| `pca9685` | `PCA9685(i2c, address=0x40)`: `freq()`, `freq(hz)`, `pwm(index)`, `pwm(index, on, off)`, `duty(index)`, `duty(index, value, invert=False)` (0–4095), `reset()` |
| `servo`   | `Servos(i2c, address=0x40, freq=50, min_us=600, max_us=2400, degrees=180)`: `position(index, degrees=…)` (or `radians=`, `us=`, `duty=`), `release(index)` |
| `adafruit_drv2605` | `DRV2605(i2c, address=0x5A)` (a `RuntimeError` if the chip isn't found: swapped SDA and SCL, no pull-ups or no common ground): `sequence[i] = Effect(n)` (1–123) or `Pause(seconds)`, `play()`, `stop()`, `set_waveform(effect, slot=0)`, `use_ERM()`, `use_LRM()`, and `mode` (`MODE_INTTRIG`, `MODE_EXTTRIGEDGE`, `MODE_EXTTRIGLVL`, `MODE_REALTIME`), `library` (`LIBRARY_EMPTY`, `LIBRARY_TS2200A` … `LIBRARY_LRA`) and `realtime_value` |
| `rotary_irq_rp2` (or `rotary_irq`) | `RotaryIRQ(pin_num_clk, pin_num_dt, min_val=0, max_val=10, incr=1, reverse=False, range_mode=RotaryIRQ.RANGE_UNBOUNDED, pull_up=False, half_step=False, invert=False)`: `value()`, `set(value=…, min_val=…, …)`, `reset()`, `close()`, `add_listener(f)`, `remove_listener(f)`; `range_mode` is `RANGE_UNBOUNDED`, `RANGE_WRAP` or `RANGE_BOUNDED` |
| `mpr121`  | `MPR121(i2c, address=0x5A)`: `touched()` (a bit for each pad), `is_touched(pad)`, `filtered_data(pad)`, `baseline_data(pad)`, `set_thresholds(touch, release)`, `reset()` |
| `mpu6050` | Three drivers for the MPU6050 (#239): Tim Hanewich's `MPU6050(i2c, addr=0x68)`: `wake()`, `sleep()`, `who_am_i()`, `read_accel_data()` (g) and `read_gyro_data()` (°/s) as tuples, `read_temperature()`, `read_accel_range()` / `write_accel_range(r)`, `read_gyro_range()` / `write_gyro_range(r)`, `read_lpf_range()` / `write_lpf_range(r)`; adamjezek98's `accel(i2c)`: `get_values()` (a dict `AcX` … `GyZ`, raw counts, and `Tmp` in °C), `get_ints()`, `get_raw_values()`; and the Pi's `mpu6050(i2c, 0x68)` (below) |
| `adxl345` | `ADXL345(i2c, address=0x53)`, as Adafruit's driver: `acceleration` (m/s², a tuple), `xValue` / `yValue` / `zValue` (raw), `range` (`RANGE_2_G` … `RANGE_16_G`), `data_rate` (`DATARATE_…`), `get_axes(gforce=False)` (a dict `x`, `y`, `z`), `RP_calculate(x, y, z)` (roll and pitch in degrees), `enable_tap_detection(tap_count=1, threshold=20, duration=50, latency=20, window=255)`, `disable_tap_detection()`, and `events["tap"]`, true once after each tap |
| `qmc5883l` | `QMC5883L(i2c, offset=50.0)`, as robert-hh's driver: `read_raw()` gives `(x, y, z, temp, status)`, `read_scaled()` gives gauss and °C, `ready()`, `reset()`, `set_oversampling(n)`, `set_range(2 or 8)`, `set_sampling_rate(10/50/100/200)`; also `get_magnet_raw()`, `get_magnet()` and `get_bearing()` (degrees clockwise from north), and a `declination` property |
| `vl53l0x` | `VL53L0X(i2c, address=0x29)`: `range` (mm, measured when you read it), `ping()`, `start()` / `start_continuous()` then `read()` (the latest reading), `stop()` / `stop_continuous()`, `set_address(a)`, `measurement_timing_budget` (µs, also `set_` / `get_measurement_timing_budget`), `data_ready`. Past 2 m it reads 8190, as a real one does when nothing comes back |
| `sh1106`  | `SH1106_I2C(128, 64, i2c, None, 0x3c)`                                                                                                            |
| `pcd8544` | `PCD8544_FRAMEBUF(spi, cs, dc, rst)` (also `PCD8544`): the Nokia 5110, 84 × 48; `contrast(0…127)`                                                |
| `st7735`  | `ST7735(spi, cs, dc, rst, bgr=True)`: the 1.8" TFT, 128 × 160 (`bgr=False` for RGB panels); `color565(r, g, b)`; `rotation(0…3)`                  |
| `ili9341` | `Display(spi, cs, dc, rst, rotation=0)`: the 2.4" TFT, 240 × 320 (rotation in degrees); `color565(r, g, b)`; also `clear(c)`, `draw_pixel`, `draw_line`, `draw_hline`, `draw_vline`, `draw_rectangle`, `fill_rectangle`, `draw_circle`, `fill_circle`, `draw_text8x8(x, y, s, c)`, `blit_buffer(buf, x, y, w, h)` (an RGB565 buffer, 2 bytes a pixel, high byte first) |
| `st7789`  | `ST7789(spi, width, height, reset=None, dc=None, cs=None, backlight=None, rotation=0)`: the 240 × 240 ST7789 TFT (the common module has no CS: leave `cs` out and it uses SPI mode 3); colours `BLACK`, `BLUE`, `RED`, `GREEN`, `CYAN`, `MAGENTA`, `YELLOW`, `WHITE`; `color565(r, g, b)` |
| `gc9a01`  | `GC9A01(spi, dc, cs, reset=None, backlight=None, rotation=0)`: the round 240 × 240 TFT (only the circle shows); the same colours as `st7789` and `color565(r, g, b)` |
| `st7920`  | `ST7920(spi, cs, rst=None)`: the 128 × 64 graphic LCD in serial mode (PSB wired LOW). Wire E to the SPI clock, R/W to MOSI and RS to `cs`. A mono framebuf: draw, then `show()` sends it |
| `micropython_dotstar` | `DotStar(spi, n, brightness=1.0, auto_write=True)`: APA102 LEDs on SPI's clock (CI) and data (DI). `dots[i] = (r, g, b)`, `dots[i]`, `len(dots)`, `fill((r, g, b))`, `show()`, `brightness` (0–1), `auto_write`, `deinit()` |
| `epaper`  | `EPD_2in9(spi, cs, dc, rst, busy)`: the 2.9" e-paper, 296 × 128. `show()` is a full refresh and waits for BUSY (about 2 s); `display_partial()`, `sleep()` |
| `framebuf`| `FrameBuffer(buf, width, height, format)` drawing into a `bytearray`, with `MONO_VLSB`, `MONO_HLSB`, `MONO_HMSB`, `RGB565`, `GS2_HMSB`, `GS4_HMSB`, `GS8`; `pixel(x, y)` reads a pixel; `poly(x, y, coords, c, fill=False)`, `scroll(dx, dy)`, `blit(fb, x, y, key)` |
| `max7219` | `Matrix8x8(spi, cs, num)`: framebuf drawing on a chain of 8 × 8 matrices, `brightness(0…15)`, `show()` (the leftmost 8 columns go to the far end of the chain, as the usual driver does) |
| `tm1637`  | `TM1637(clk=Pin(2), dio=Pin(3))`: `number(n)`, `numbers(12, 34, colon=True)`, `show('AbCd', colon=False)`, `hex(v)`, `write(segments, pos)`, `brightness(0…7)`, `encode_digit`, `encode_char`, `encode_string` |
| `ht16k33_seg` | `Seg14x4(i2c, address=0x70)`: `print('COOL')` (a `.` lights the dot), `fill(1)`, `set_digit_raw(i, bits)`, `show()`, `auto_write`, `brightness` (0–1) |
| `i2c_lcd` | `I2cLcd(i2c, 0x27, 2, 16)`; `gpio_lcd`: `GpioLcd(rs_pin=…, enable_pin=…, d4_pin=…, d5_pin=…, d6_pin=…, d7_pin=…, num_lines=2, num_columns=16)` (or `d0_pin`–`d7_pin`). Both: `putstr(s)` (`\n` starts the next line), `putchar`, `move_to(col, row)`, `clear`, `home`, `custom_char(n, bytes)`, `backlight_on`/`off`, `display_on`/`off`, `show_cursor`/`hide_cursor`, `blink_cursor_on`/`off`. `lcd_api` is there for imports. |
| `xpt2046` | `Touch(spi, cs, int_pin=None, width=240, height=320)`: `raw_touch()` gives `(x, y)` from 0–4095 or `None`, `get_touch()` the same scaled to the screen, `is_touched()` |
| `nrf24l01` | `NRF24L01(spi, cs, ce, channel=46, payload_size=16)` (cs and ce are `Pin`s; `OSError` "nRF24L01+ Hardware not responding" with nothing on SPI): `open_tx_pipe(b"…")`, `open_rx_pipe(pipe, b"…")`, `start_listening()`, `stop_listening()`, `any()`, `recv()` (bytes of the payload size), `send(buf)` (`OSError` "send failed" with no acknowledgement), `set_channel`, `set_power_speed(POWER_0…POWER_3, SPEED_250K / SPEED_1M / SPEED_2M)` (250 kbps by default), `set_crc(0–2)`, `flush_rx`, `flush_tx`, `reg_read`, `reg_write`. The same Radio link as C's `RF24`: set RF24 to channel 46, 16-byte payloads and `RF24_250KBPS` to talk to it |
| `dfplayermini` | `Player(pin_TX, pin_RX)` on `UART(1)` at 9600 baud (UART 2 on boards without UART 1; the pins are the UART's own): `play(n)`, `play('next')`, `play('prev')`, `play()` (resume), `pause()`, `resume()`, `stop()`, `fadeout(ms)`, `loop_track(n)`, `loop()`, `loop_disable()`, `volume(v)` (0–30, and gives the volume), `volume_up()`, `volume_down()`, `module_sleep()`, `module_wake()`, `module_reset()`, `cmd(command, parameter)`; `IDLE`, `PAUSED`, `PLAYING` |

An **HC-05** Bluetooth module needs no module: it is a `machine.UART` at 9600 baud, as on the real board (`UART(0, baudrate=9600)` on GP0 and GP1). On the Pi-style board it is `serial.Serial('/dev/serial0', 9600)`.
| `mcp3008` | `MCP3008(spi, cs, ref_voltage=3.3)` (#277): `read(pin, is_differential=False)` gives 0–1023 for CH0–CH7 (or, differential, the pair 0 = CH0 − CH1 … 7 = CH7 − CH6), `reference_voltage()`. Each reading is one SPI message with `cs` LOW; 0 if nothing answered |
| `vs1053_syn` | `VS1053(spi, reset, dreq, xdcs, xcs, sdcs=None, mp=None)` (#287), as Peter Hinch's driver: `volume(left, right, powerdown=False)` in dB (0 loudest, −63.5 quietest), `play(name)` plays a track from the card and returns when it ends (`'/fc/track001.mp3'` … `track004.mp3`; the real driver takes an open file), `sine_test(seconds=10)`, `cancel()`, `reset()`, `version()` (4 for a VS1053), `decode_time()`, `mode()`, `mode_set(bits)`, `mode_clear(bits)`. OSError(19) if the decoder doesn't answer, OSError(2) if the file isn't on the card |
| `rh_ask` | `RH_ASK(speed=2000, rx_pin=11, tx_pin=12, ptt_pin=None)` (#285): RadioHead's ASK format for a 433 MHz transmitter and receiver, the same packets as C's `RH_ASK`: `init()`, `send(data)` (up to 60 bytes), `wait_packet_sent()`, `available()`, `recv()` (the message's bytes, or `None`), `set_this_address(n)`, `set_header_to(n)`, `header_from()`. MicroPython has no RadioHead; this follows the C library's names |
| `lora` | `SX1278(spi, cs, dio0=…, reset=…)` or `SX1276(…)` (#285), micropython-lib's LoRa driver with its default settings (434 MHz, spreading factor 7, 125 kHz, sync word 0x12; `lora_cfg` must be left out): `send(data)` waits until the packet has gone, `recv(timeout_ms=None)` waits for one (its bytes, or `None`), `start_recv()` and `poll_recv()` listen without waiting, `standby()`, `sleep()`. It talks to the chip register by register over SPI, as C's `LoRa` does, so a Pico and a Nano talk when their settings match; raises `OSError` when the chip doesn't answer |

Every graphic screen module (`ssd1306`, `sh1106`, `pcd8544`, `st7735`, `ili9341`, `st7789`, `gc9a01`, `st7920`, `epaper`) draws with framebuf's calls: `fill(c)`, `pixel(x, y, c)`, `hline`, `vline`, `line`, `rect(x, y, w, h, c, fill=False)`, `fill_rect`, `ellipse`, `poly(x, y, coords, c, fill=False)` (coords a list of x, y pairs), `text(s, x, y, c)`, `blit(fb, x, y)`, `scroll(dx, dy)` (the area left behind keeps its pixels, as in MicroPython), `invert(v)`, `contrast(v)`, `show()`, and `width` and `height`. Mono screens take 0 and 1 (on the e-paper, as Waveshare's driver has it, 0 is black ink and anything else, such as `0xff`, white paper); the colour TFTs take RGB565 (`color565`) and draw as they go, so `show()` does nothing there.

The **MCP4131** digital potentiometer and the **23LC1024** SRAM need no module (#277): pull CS LOW with a `Pin`, `spi.write(bytes([0x00, 64]))` moves the pot's wiper to 64 (0–128), and for the SRAM `spi.write(bytes([0x02, 0, 0, 0]) + data)` writes and `spi.write(bytes([0x03, 0, 0, 0]))` then `spi.read(n)` reads back, all before CS goes HIGH again (the message ends there). The 23LC1024's HOLD pin must be tied to VCC. The **ADC0804** and **DAC0808** need no module either: `Pin` values on their parallel pins (see the [C subset](microcontroller-c-subset.md#data-converters-and-memory-chips-277)).

A **keypad** needs no module: make each row pin `Pin(n, Pin.IN, Pin.PULL_UP)`, then for each column `init(Pin.OUT)`, `value(0)`, read the rows (a LOW row has its key pressed) and `init(Pin.IN)` again. The "Scan a keypad in Python" Template does this. `RotaryIRQ` counts one for each click of a rotary encoder, using Pin interrupts on CLK and DT (the encoder board has its own pull-ups, so `pull_up=False` is fine); listeners run like interrupt handlers.

These are on every MicroPython board (the Pico-style, Pico W-style, ESP32-style and ESP32-S3-style):

| Module      | What it has                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `machine`   | `Timer(id)`: `init(mode=Timer.PERIODIC, period=ms, callback=f)` (or `freq=hz`; `Timer.ONE_SHOT` for once), `deinit()`. The callback gets the Timer and runs in simulated time, between statements and during `sleep` |
|             | `SPI(id, baudrate=…, polarity=0, phase=0, bits=8, firstbit=SPI.MSB, sck=…, mosi=…, miso=…)` and `SoftSPI(…)`: `init`, `read(n)`, `readinto(list)`, `write(b'…')`, `write_readinto(b'…', list)`, `deinit()` |
|             | `freq()`: the clock speed in Hz                                                                                                                              |
|             | `I2S(0, sck=Pin(n), ws=Pin(n), sd=Pin(n), mode=I2S.TX, bits=16, format=I2S.MONO, rate=8000, ibuf=20000)` (#287; also `I2S.RX`, `I2S.STEREO`): `write(buf)` sends little-endian samples and waits while the buffer is full, `readinto(buf)` reads from an I2S microphone, `deinit()`. A MAX98357 amplifier plays what it gets |
| `neopixel`  | `NeoPixel(Pin(n), count)`: `np[i] = (r, g, b)`, `np[i]`, `len(np)`, `fill((r, g, b))`, `write()` (sent in GRB order)                                         |
| `sr_74hc595_bitbang` | `SR(ser, srclk, rclk, srclr=None, oe=None)` (each a `Pin`), the 74HC595 driver: `bit(value, latch=False)` shifts one bit in, `bits(value, num, latch=False)` the `num` lowest bits, highest first, `latch()` copies the register to the outputs, `clear(latch=True)` pulses SRCLR LOW and `enable(enabled=True)` drives OE (both raise `RuntimeError` without that Pin) |
| `pcf8574`   | `PCF8574(i2c, address=0x20)`: `check()`, `port` (all eight Pins as a byte; read or set), `pin(n)` to read, `pin(n, value)` to set, `toggle(n)`. A Pin set to 1 is a weak pull-up, so it reads as an input too |
| `mcp23017`  | `MCP23017(i2c, address=0x20)`: `pin(n, mode=…, value=…, pullup=…, polarity=…, interrupt_enable=…, interrupt_compare_default=…, default_value=…)` (Pins 0–7 are GPA0–GPA7, 8–15 GPB0–GPB7), `init()`, `config(interrupt_polarity=…, interrupt_open_drain=…, sda_slew=…, sequential_operation=…, interrupt_mirror=…, bank=…)`, `interrupt_triggered_gpio(port)`, `interrupt_captured_gpio(port)`; `mcp[n]` is one Pin: `value()`, `value(v)`, `input(pull=…)`, `output(val=…)`; `porta` and `portb` (and the 16-bit properties on the chip) have `mode`, `input_polarity`, `interrupt_enable`, `default_value`, `interrupt_compare_default`, `io_config`, `pullup`, `interrupt_flag`, `interrupt_captured`, `gpio` and `output_latch` |
| `ads1x15`   | `ADS1115(i2c, address=0x48, gain=1)` (also `ADS1015`): `read(rate=4, channel1=0, channel2=None)` (a single reading; `channel2` makes it differential), `raw_to_v(raw)`, `set_conv(rate, channel1, channel2=None)`, `read_rev()`, `alert_start(rate, channel1, channel2=None, threshold_high=0x4000, threshold_low=0, latched=False)`, `conversion_start(rate, channel1, channel2=None)`, `alert_read()`, `gain` (0–5: ±6.144 V to ±0.256 V) |
| `mcp4725`   | `MCP4725(i2c, address=BUS_ADDRESS[0])` (0x62): `write(value)` (0–4095) gives `True`, `read()` gives `(eeprom_busy, power_down, value, eeprom_power_down, eeprom_value)`, `config(power_down='Off', value=0, eeprom=False)` (`eeprom=True` saves the start-up value, about 25 ms) |
| `sdcard`    | `SDCard(spi, cs)`: a microSD card on an `SPI` bus with CS on the `cs` Pin, as MicroPython's `sdcard.py`; raises `OSError: [Errno 19] ENODEV` ("no SD card") when no card answers |
| `os` (`uos`) | `mount(sd, '/sd')`, `umount('/sd')`, `listdir(path)`, `mkdir`, `rmdir`, `remove`, `stat(path)` (size at `[6]`), `getcwd`, `chdir`, `sep`, `VfsFat(sd)` |
| `open`      | `open('/sd/log.csv', 'w')` (also `'r'`, `'a'`, with `+`, `b` or `t`): `write(s)`, `read(n)`, `readline()`, `readlines()`, `seek`, `tell`, `flush()`, `close()`; works with `with` and `for line in f`. Only paths under a mounted card work: others raise `OSError: [Errno 2] ENOENT` |

SPI bus ids are 0 and 1 on the Pico-style boards and 1 and 2 on the ESP32-style boards, as on the real chips.

**Shift registers and multiplexers** need no other module. MicroPython has no `shiftOut`: bit-bang the clock and data with `Pin.value`, or use `sr_74hc595_bitbang` for a 74HC595. Each `Pin.value` write takes a few microseconds, as on the real board, and the chip sees each edge. To read a 74HC165, take SH/LD LOW and HIGH again, then 8 times read QH and pulse the clock: QH shows the first bit as soon as the chip has loaded. A CD4051 or 74HC4067 needs only its select Pins set to the channel's bits, then an `ADC` read of its common Pin. The "Binary counter on a shift register" and "Eight inputs in Python" Templates do this.
|             | `RTC()` (#241): `datetime()` gives `(year, month, day, weekday, hours, minutes, seconds, subseconds)`, starting at the real time when the Run starts and counting at its Time scale; `datetime(tuple)` sets it; `init(tuple)` |
| `ds1307`    | `DS1307(i2c, addr=0x68)`: `datetime()` / `datetime((y, mo, d, wd, h, mi, s, 0))` (the same tuple as `RTC`), `halt()` (True until started) / `halt(False)`, `square_wave(freq)` (0 for off, 1, 4096, 8192 or 32768 Hz) |
| `ds3231`    | `DS3231(i2c, addr=0x68)`: `datetime()` / `datetime(tuple)`, `temperature()` (°C, in steps of 0.25), `lost_power()` (True after power left a clock with no coin cell) |
| `micropyGPS` | `MicropyGPS(local_offset=0, location_formatting='ddm')`: `update(char)` with each character from the UART (the sentence type when one ends), `latitude` / `longitude` (`[deg, min, 'N']`, or `'dd'`/`'dms'` forms), `latitude_string()`, `longitude_string()`, `satellites_in_use`, `timestamp` (`[h, m, s]`), `date` (`[d, m, y]`), `date_string()`, `valid`, `fix_stat`, `fix_type`, `altitude`, `hdop`, `speed`, `course`, `clean_sentences`, `crc_fails`, `char_count` |
| `mfrc522`   | `MFRC522(sck, mosi, miso, rst, cs)` (wendlers' driver, Pin numbers) or `MFRC522(spi_id=0, sck=18, miso=16, mosi=19, cs=17, rst=20)` (danjperron's): `request(REQIDL)` gives `(stat, bits)`, `anticoll()` / `SelectTagSN()` give `(stat, uid)`, `select_tag(uid)`, `auth(AUTHENT1A, block, key, uid)`, `read(block)`, `write(block, data)`, `stop_crypto1()`, `halt()`, `version()`, `antenna_on()`, `reset()`, `init()`, `tohexstring(uid)`; `OK`, `NOTAGERR`, `ERR` |
| `sdcard`    | `SDCard(spi, cs)` (#248): raises `OSError` with no card, or with the module on 3.3 V |
| `os` (`uos`) | `mount(card, '/sd')`, `umount('/sd')`, `listdir(path)`, `ilistdir`, `mkdir`, `remove`, `rmdir`, `stat`, `getcwd`, `chdir`, `sep`, `VfsFat(card)`; with `os` imported, `open(path, 'r' / 'w' / 'a')` gives a file with `write`, `read`, `readline`, `readlines`, `seek`, `tell`, `flush`, `close`, `for line in f`, and `with open(...) as f:`. Paths outside a mount are the board's own pretend flash. |
| `adafruit_fingerprint` | `Adafruit_Fingerprint(uart)` (#283; it checks the password at once and raises `RuntimeError` if the reader doesn't answer): `get_image()`, `image_2_tz(slot)`, `create_model()`, `store_model(id, slot=1)`, `load_model(id, slot=1)`, `delete_model(id)`, `empty_library()`, `finger_search()`, `finger_fast_search()`, `count_templates()`, `read_templates()`, `read_sysparam()`, `verify_password()`, `set_led(color, mode, speed, cycles)`; `finger_id`, `confidence`, `template_count`, `templates`, `status_register`, `system_id`, `library_size`, …; `OK`, `NOFINGER`, `NOTFOUND`, … |
| `ov7670`    | `OV7670(i2c, data_pins=[Pin(6), …, Pin(13)], clock=Pin(14), vsync=Pin(15), href=Pin(16), mclk=Pin(17))` (#283, Adafruit's CircuitPython driver): `size` (`OV7670_SIZE_DIV1` 640 × 480 … `OV7670_SIZE_DIV8` 80 × 60, `OV7670_SIZE_DIV16` 40 × 30), `colorspace` (`OV7670_COLOR_RGB` RGB565, or `OV7670_COLOR_YUV`), `width`, `height`, `test_pattern`, `flip_x`, `flip_y`, `capture(buf)` (a bytearray of `width * height * 2`), `deinit()` |

The #283 parts: `machine.I2S(0, sck=Pin(16), ws=Pin(17), sd=Pin(18), mode=I2S.RX, bits=16, format=I2S.MONO, rate=16000, ibuf=4000)` reads an INMP441 I2S microphone; `readinto(buf)` fills a bytearray with little-endian signed samples and returns how many bytes, `write(buf)` sends some, and `deinit()` stops it (`I2S.RX`, `I2S.TX`, `I2S.MONO`, `I2S.STEREO`). The fingerprint reader answers on a `UART` at 57600 baud (its TX to the board's RX). The OV7670 camera's SIOC and SIOD go on I2C with pull-ups. The analog ones (pH, TDS, turbidity, the analog microphones and the wind vane) are read with `ADC`, and the anemometer, rain gauge and Geiger counter pulses with `pin.irq`. The Pi-style board has `adafruit_fingerprint` too, on `serial`.

SPI bus ids are 0 and 1 on the Pico-style boards and 1 and 2 on the ESP32-style boards, as on the real chips.

The clocks, the GPS, the RFID reader and the memory card (#241, #248) are the same parts C uses: the DS1307 and DS3231 answer at 0x68 on I2C, the NEO-6M sends real NMEA sentences at 9600 baud to a `UART` (its TX to the board's RX), the RC522 and the microSD module are SPI devices. A tag on the RC522 is a 1 KB MIFARE Classic card (default key `[0xFF] * 6`) that keeps what is written to it for the Run. The memory card is a pretend FAT filesystem that lives for the Run and is empty at Reset (ADR-0107); the **Card files** panel lists its files. The Pi-style board has `ds1307`, `ds3231` and `micropyGPS` too.

### CAN, Modbus, Ethernet, NFC, RFID and FM radio (#286)

These modules are on every MicroPython board (not the Pi-style board). Each drives the same part, through the same code, as its C library (`docs/microcontroller-c-subset.md`).

| Module           | What you can use |
| ---------------- | ---------------- |
| `mcp2515`        | After jxltom's micropython-mcp2515. `CAN(spi, cs)` (a `machine.SPI` and the chip-select `Pin`): `reset()`, `setBitrate(CAN_SPEED.CAN_500KBPS, CAN_CLOCK.MCP_8MHZ)`, `setNormalMode()`, `setLoopbackMode()`, `setListenOnlyMode()`, `setConfigMode()`, `setSleepMode()`, `sendMessage(frame)` (waits up to 50 ms for the frame to go: `ERROR.ERROR_FAILTX` when no other node acknowledged it), `checkReceive()`, `readMessage()` gives `(error, frame)` (`(ERROR.ERROR_NOMSG, None)` with nothing waiting), `checkError()`, `getErrorFlags()`, `errorCountTX()`, `errorCountRX()`. `CANFrame(can_id, data=b'')` has `can_id`, `arbitration_id`, `data`, `dlc`, `is_extended_id`, `is_remote_frame`; `CAN_EFF_FLAG`, `CAN_RTR_FLAG`, `CAN_SFF_MASK`, `CAN_EFF_MASK`. `ERROR`: `ERROR_OK`, `ERROR_FAIL`, `ERROR_ALLTXBUSY`, `ERROR_FAILINIT`, `ERROR_FAILTX`, `ERROR_NOMSG`. `CAN_CLOCK`: `MCP_8MHZ`, `MCP_16MHZ`, `MCP_20MHZ` (match the module's Crystal setting). |
| `umodbus.serial` | brainelectronics' micropython-modbus. `Serial(pins=(tx, rx), baudrate=9600, uart_id=0, ctrl_pin=15)`, a Modbus RTU master (`ctrl_pin` is the RS-485 module's DE and RE, HIGH while it sends): `read_coils(slave_addr, starting_addr, coil_qty)` (a list of bools), `read_discrete_inputs`, `read_holding_registers(slave_addr, starting_addr, register_qty, signed=True)` and `read_input_registers` (tuples), `write_single_coil(slave_addr, output_address, output_value)`, `write_single_register(slave_addr, register_address, register_value, signed=True)`, `write_multiple_registers(slave_addr, register_address, register_values)` (True when the slave confirms). No reply within 2 s raises `OSError`, as does a bad CRC or an exception reply. `ModbusRTU(addr=1, pins=…, baudrate=…, uart_id=…, ctrl_pin=…)` is a slave: `add_hreg(address, value)`, `add_ireg`, `add_coil`, `add_ist` (a value or a list for consecutive addresses), `get_hreg(address)` / `set_hreg(address, value)` and the same for the others, and `process()` in the main loop, which answers any request that has arrived (True if it answered one). `setup_registers(registers={…})` isn't there, since dictionaries aren't: use `add_hreg` and friends. |
| `wiznet5k`       | WIZnet's `network.WIZNET5K`, as its own module. `WIZNET5K(spi, cs, rst)` (raises `OSError` when no W5500 answers): `active(True)`, `ifconfig('dhcp')` (waits for an address from the pretend network, about a second; `OSError` with the cable unplugged), `ifconfig()` gives `(ip, mask, gateway, dns)`, `isconnected()`, `status()`. Then `urequests` reaches the pretend server over the cable, as it does over Wi-Fi. The W5500 is reached on the board's first SPI port's Pins (`SPI(0)`'s on the Pico-style board). |
| `urequests` (`requests`) | On every MicroPython board now (#286): without Wi-Fi it works once a `WIZNET5K` has an address. |
| `pn532`          | After Adafruit's PN532 driver. `PN532_I2C(i2c, debug=False, irq=None, reset=None)`, `PN532_SPI(spi, cs_pin)`, `PN532_UART(uart)` (a `machine.UART` at 115200 baud; the module's SDA is its TX and SCL its RX): `firmware_version` gives `(ic, version, revision, support)` (`RuntimeError: Failed to detect the PN532` when it doesn't answer — check its interface switches), `SAM_configuration()`, `read_passive_target(card_baud=0, timeout=1)` gives the UID as a list of bytes, or None, `mifare_classic_authenticate_block(uid, block_number, key_number, key)` (`MIFARE_CMD_AUTH_A` 0x60 or `MIFARE_CMD_AUTH_B`), `mifare_classic_read_block(block_number)` (16 bytes, or None), `mifare_classic_write_block(block_number, data)`. |
| `rdm6300`        | Modelled on arduino12's Arduino `rdm6300` library (there is no common MicroPython one). `Rdm6300(uart)` (a `machine.UART` at 9600 baud, the reader's TX on the board's RX): `read_card()` gives the 32-bit ID of the tag in the field (as `get_tag_id`), or None; `read_new_card()` gives it once each time a tag comes near (as `get_new_tag_id`); `tag_near()`. |
| `TEA5767`        | alankrantas' micropython-TEA5767. `Radio(i2c, addr=0x60, freq=87.5, band='US', stereo=True, soft_mute=True, noise_cancel=True, high_cut=True)`: `set_frequency(mhz)`, `change_freq(step)`, `search(True, dir=1, adc=7)` (up with `dir=1`, down with `0`; stop level 5, 7 or 10), `mute(True)`, `standby(True)`, `read()`; then `frequency`, `is_ready`, `is_stereo`, `signal_adc_level` (0–15) and `band_limit`. Five pretend stations are on the air: 88.6, 93.2, 97.4, 101.1 and 105.8 MHz. |

The SIM800L needs no module: send it AT commands on a `machine.UART` at 9600 baud, as on the real modem (`AT+CMGF=1`, then `AT+CMGS="+447700900123"`, the text and `chr(26)`).

## Pico W-style board (MicroPython)

The Pico W-style board has the Pico's Pins, plus Wi-Fi. Its on-board LED hangs off the Wi-Fi chip, so it is `Pin("LED")` and not a GPIO: `Pin(25)` doesn't light it, as on the real board. In C it is `LED_BUILTIN`.

## XIAO-style and Black Pill-style boards (MicroPython, #279)

Both work at 3.3 V and take `machine.Pin`, `ADC`, `PWM`, `UART` and `I2C` as on the Pico-style board, with Pins named as the real ports name them:

- **XIAO-style board (SAMD21):** `Pin("A0_D0")` … `Pin("A10_D10")` (or `"D0"`…`"D10"`, `"A0"`…`"A10"`), or the number `0`–`10`. Its user LED is `Pin("USER_LED")`, lit by `0`. On the real board `A0` is also a DAC; in MicroPython the subset has no `DAC` class, so use C's `analogWrite(A0, v)` for a true voltage.
- **Black Pill-style board (STM32F411):** `Pin("C13")` or `Pin("PC13")`, `Pin("A0")` … `Pin("B15")`. Its blue LED is `Pin("C13")`, lit by `0`; its KEY button is on `Pin("A0")`.

The other boards of #279 (Pro Mini-, Pro Micro-, Due- and Digispark-style) run C only, as the real ones do.

## ESP32-style and ESP32-S3-style boards (MicroPython)

Pins are numbered by GPIO: `Pin(23)` is GPIO 23. Both boards work at 3.3 V. The ESP32-style board's blue LED is `Pin(2)`; the ESP32-S3-style board's RGB LED is an addressable LED on GPIO 48: drive it with `neopixel.NeoPixel(Pin(48), 1)`.

| Module    | What it has                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `machine` | `Pin` as on the Pico-style board. On the ESP32-style board, GPIO 34–39 are input-only: `Pin(34, Pin.OUT)` raises `ValueError: GPIO 34 is input-only`          |
|           | `ADC(Pin(n))` on an ADC Pin: `read()` gives 0–4095, `read_u16()` 0–65535, `read_uv()` microvolts. `atten(ADC.ATTN_11DB)` (also `ATTN_0DB`, `ATTN_2_5DB`, `ATTN_6DB`, or `ADC(pin, atten=…)`) sets the full scale to about 3.3 V, 2.0 V, 1.34 V or 1.0 V; 0 dB (1.0 V) unless you set it. `width(ADC.WIDTH_9BIT…WIDTH_12BIT)` shortens `read()` |
|           | `PWM(Pin(n), freq=5000, duty=512)`: `freq(hz)`, `duty(0…1023)`, `duty_u16(0…65535)`, `deinit()`; 5 kHz unless you set it                                   |
|           | `TouchPad(Pin(n))` on a touch Pin (GPIO 0, 2, 4, 12–15, 27, 32 and 33 on the ESP32-style board; 1–14 on the ESP32-S3-style board): `read()`, `config(v)`      |
|           | `UART`, `I2C` and `SoftI2C` as on the Pico-style board, on the board's own Pins                                                                             |

## Microcontroller chips (MicroPython-style)

The ATmega328P and ATtiny85 chips (ADR-0098) can run Python as well as C: pick the language in the code panel, as on a board. A real ATmega328P or ATtiny85 is too small for MicroPython; here a chip runs the same subset so a learner can stay in one language. Its modules are `machine`, `time`, `math` and `micropython`. Pins are the Arduino numbers: `Pin(13)` is the ATmega328P's chip Pin 19, and `Pin(0)` to `Pin(4)` are the ATtiny85's PB0–PB4. `PWM` works on the PWM Pins of [the C subset's table](microcontroller-c-subset.md#microcontroller-chips), and `ADC` on the analogue ones. The ATtiny85 has no `UART`. A chip runs only once it has power, RESET pulled up and (on **External crystal**) a crystal with its load capacitors.

## Wi-Fi boards: `network` and `urequests`

The Pico W-style, ESP32-style and ESP32-S3-style boards join the same pretend network as C's `WiFi` and `HTTPClient` (ADR-0064): joining takes 2 s and each request 50 ms. Nothing leaves your browser; the **Network monitor** shows each request.

```python
import network
import time
import urequests

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Sparkbench", "password")
while not wlan.isconnected():
    time.sleep(0.25)

r = urequests.post("http://sparkbench.local/weather", data="t=21.5")
print(r.status_code, r.text)
r.close()
```

| Module                   | What it has                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `network`                | `WLAN(network.STA_IF)`: `active(True)`, `connect(ssid, password)`, `isconnected()`, `status()` (and `status('rssi')`), `ifconfig()`, `config('essid')`, `disconnect()`; `STAT_IDLE`, `STAT_CONNECTING`, `STAT_GOT_IP` |
| `urequests` (`requests`) | `get(url)`, `post(url, data=…)` or `post(url, json=…)`: a response with `status_code`, `text`, `content`, `json()`, `close()`                   |

On the ESP32-style boards, `connect` before `active(True)` raises `OSError: Wifi Not Started`, as on the real board; the Pico W-style board's Wi-Fi starts active. A request before the board has joined raises `OSError` (errno -202 on the ESP32-style boards, -2 on the Pico W-style board). `json()` gives lists, numbers and strings as usual, and an object as a read-only dictionary-like value: `d["key"]`, `d.get("key")`, `keys()`, `values()`, `items()`, `len(d)` and `"key" in d`.

`UART` sends and receives whole bytes, timed at the baud rate (10 bits each), to another board whose RX is wired to this board's TX (and back) with a common ground. `read` and `readline` give what has arrived so far, or `None` if nothing has. `flush()` waits until every byte written has gone out and `txdone()` says whether they have, so an RS-485 Program drops its transceiver's DE only once the bytes are out (#270).

### Gaps

- The display modules are small versions of the drivers people use on real boards, drawn by the same libraries as C's (so a frame looks the same from either language); a real driver file may name a call differently.
- `I2C`, `dht`, `ssd1306` and `mpr121` talk to the Circuit's I2C devices, DHT11 and DHT22 sensors and OLED screen through the same simulated bus as C's `Wire`, `DHT` and `Adafruit_SSD1306`. With nothing answering, reading or writing an I2C address raises `OSError: [Errno 19] ENODEV` (or `[Errno 5] EIO` when SDA and SCL have no pull-ups), `measure()` raises `OSError: [Errno 110] ETIMEDOUT` and `SSD1306_I2C(...)` raises `OSError: [Errno 5] EIO`, as on a real board. Catch them with `try`/`except OSError`. The screen's text uses the C library's 6 × 8 font, not MicroPython's 8 × 8 one.
- `veml6070` is the CircuitPython driver's `VEML6070` class for the UV sensor. `uv_raw` reads the 16-bit count (187 for each UV index at `1_T`, scaled by the integration time) and `get_index(raw)` names the risk level for that count. With no sensor answering at 0x38, `VEML6070(...)` raises `OSError: [Errno 19] ENODEV`.
- `pcf8574`, `mcp23017`, `ads1x15` and `mcp4725` (#245) follow mcauser's, robert-hh's and wayoda's MicroPython drivers. MicroPython has no `shiftOut`: shift a byte into a 74HC595 by setting the data Pin and pulsing the clock Pin eight times, then pulsing the latch.
- An HC-05 Bluetooth module needs no module: it is a serial port. `UART(0, 9600)` on the Pico-style board (GP0 TX to its RXD, GP1 RX from its TXD); what the Program writes goes to the pretend phone, and what the phone sends is read with `any()` and `read()`. `nrf24l01` sends through the same simulated SPI bus and `RF24` library as C, so a Pico's radio and a Nano's radio talk to each other when their channel, data rate, address and payload size match (#245).
- The HC-06 and the HM-10 (#285) need no module either: each is a serial port on `UART(0, 9600)`, just like the HC-05. The HC-06 answers AT commands such as `AT+NAMEROBOT` (reply `OKsetname`, with no line ending) while nothing is connected; the HM-10 speaks Bluetooth Low Energy, answers `AT+NAME?` with `OK+NAME:HMSOFT`, and drops its link while its BRK Pin is LOW. `rh_ask` keys a 433 MHz transmitter's DATA Pin itself and decodes the receiver's DATA edges, so the receiver's 5 V DATA needs a divider to a 3.3 V board's Pin.
- `bh1750`, `tcs34725` and `apds9960` follow the common MicroPython drivers (PinkInk, Adafruit, liske) and talk to the sensors through the same `I2C` bus, raising the same `OSError`s. The TCS3200 needs no module: count its OUT edges with `Pin.irq` for a fixed time.
- `mpu6050`, `adxl345`, `qmc5883l` and `vl53l0x` (#239) follow the MicroPython drivers most used with these parts and reach the same simulated chips as C's `Adafruit_MPU6050`, `Adafruit_ADXL345_U`, `QMC5883LCompass` and `Adafruit_VL53L0X`, register by register through the same `I2C` bus. With nothing answering they raise the same `OSError` as `I2C` does (or, for `ADXL345` and `VL53L0X`, a `RuntimeError` when the chip's ID is wrong, as their drivers do). The GP2Y0A21, RCWL-0516 and SW-420 need no module: read them with `ADC` or `Pin`.
- `hx711`, `ina219` and `max30102` follow the MicroPython drivers most used with these parts (robert-hh's `hx711`, chrisb2's `ina219` and n-elia's `max30102`) and reach the same simulated chips as C's `HX711`, `Adafruit_INA219` and `MAX30105`. `HX711(...)` raises `OSError` when no HX711 answers on those pins, `INA219` and `MAX30102` raise `OSError: [Errno 19] ENODEV` when nothing answers at their address. `get_units()` in `hx711` is smoothed by `read_lowpass()`, so it takes a few readings to settle after the weight changes, as on a real one. A water-flow sensor needs no module: count its pulses with `Pin.irq`.
- `bmp280`, `bme280`, `sht31`, `ahtx0` and `sgp30` follow the MicroPython drivers most used with these sensors (dafvid's `bmp280`, robert-hh's `bme280_float`, kfricke's `sht31`, targetblank's `ahtx0` and Adafruit's `sgp30`) and reach the same simulated chips as C's Adafruit libraries, raising `OSError: [Errno 19] ENODEV` when nothing answers at their address. The BME280's driver uses its floating-point sums, so its readings can differ from C's integer ones in the last digit. The SGP30 reads 400 ppm and 0 ppb for its first 15 s.
- `pcf8574`, `mcp23017`, `ads1x15` and `mcp4725` follow the MicroPython drivers most used with these chips (mcauser's `pcf8574` and `mcp23017`, robert-hh's `ads1x15` and wayoda's `mcp4725`) and reach the same register models as C's `PCF8574`, `Adafruit_MCP23X17`, `Adafruit_ADS1X15` and `Adafruit_MCP4725`; each raises `OSError: [Errno 19] ENODEV` when nothing answers at its address. `ads1x15`'s `read` waits for the conversion (1/rate seconds). The 24LC256 EEPROM needs no module: `i2c.writeto_mem(0x50, address, data, addrsize=16)` writes up to 64 bytes within one page, and `i2c.readfrom_mem(0x50, address, n, addrsize=16)` reads. For about 5 ms after a write the chip doesn't answer and both raise `OSError: [Errno 19] ENODEV`, so `time.sleep_ms(5)` first. Its contents stay through a power cut for the rest of the Run.
- `onewire` and `ds18x20` are MicroPython's own modules, over the same simulated 1-Wire bus as C's `OneWire` (ADR-0112): every reset, ROM command and scratchpad read goes bit by bit. With no 4.7 kΩ pull-up on DQ, `scan()` finds nothing and `reset(True)` raises `OneWireError`. `read_temp` checks the scratchpad's CRC and raises `Exception: CRC error` when the probe went away. `max6675` is micropython-hw-lib's driver and reads the same simulated chip as C's `MAX6675`; with nothing answering on those Pins, `error()` is 1. The LM35 and the MQ gas sensors need no module: read them with `ADC`. An MQ module's AO can reach 5 V, so divide it down for a 3.3 V Pin.
- `tsl2561`, `veml7700`, `as7341`, `mpu9250`, `bno055`, `paj7620`, `tfluna` and `ina226` follow the MicroPython drivers most used with these parts and reach the same simulated chips as C's `Adafruit_TSL2561_Unified`, `Adafruit_VEML7700`, `Adafruit_AS7341`, `MPU9250`, `Adafruit_BNO055`, `RevEng_PAJ7620`, `TFLI2C` and `INA226` (#282). With nothing answering at their address they raise `OSError: [Errno 19] ENODEV`. The GUVA-S12SD, ADXL335, JSN-SR04T and slotted speed sensor need no module: read them with `ADC`, `machine.time_pulse_us` and `Pin.irq`. A TF-Luna with **CONFIG** open sends 9-byte frames at 115200 baud: read them with `UART(0, baudrate=115200, tx=Pin(0), rx=Pin(1))`.
- `mlx90614` (mcauser's), `amg88xx` (peterhinch's), `max31865`, `pms5003` (after Pimoroni's), `mhz19` and `scd4x` (peter-l5's) follow the drivers most used with these parts (#281). The I2C and SPI ones reach the same simulated chips as C's `Adafruit_MLX90614`, `Adafruit_AMG88xx`, `Adafruit_MAX31865` and `SensirionI2CScd4x`; an I2C one that doesn't answer raises `OSError`. `pms5003` and `mhz19` talk to a `machine.UART` byte by byte, as the real drivers do. The pulse sensor, AD8232 and GP2Y1010 need no module: read them with `ADC` and `Pin` (`time.sleep_us(280)` before reading the GP2Y1010).
- `pca9685` and `servo` are the drivers MicroPython's own examples use for the PCA9685 servo board, on the same bus. For a continuous-rotation servo, `position(0, us=2000)` turns it forwards, `us=1000` backwards and `us=1500` stops it.
- Steppers need no module: switch their driver's Pins in order (1100, 0110, 0011, 1001 for a 28BYJ-48 on a ULN2003), or pulse an A4988's or DRV8825's STEP Pin with DIR set. An encoder is counted with `Pin.irq`.
- `SPI` and `SoftSPI` use the same simulated SPI bus as C's `SPI` (ADR-0082): with no device answering, every byte read is `0xFF`, as from a floating MISO line. `SPI(1)` on the ESP32-style boards (HSPI) needs its `sck`, `mosi` and `miso` Pins given; `SPI(2)` (VSPI) is the board's `SPI` Pins.
- `neopixel`'s `write()` sends the colours down the Pin's addressable-LED line, as C's `Adafruit_NeoPixel` does. The ESP32-S3-style board's own RGB LED is shown in one colour: it lights when any colour value is above 0.
- Nothing touches a `TouchPad` yet: `read()` always gives the untouched value (about 600 on the ESP32-style board, 28000 on the ESP32-S3-style board).
- An error inside a `Timer` callback stops the Program, with the callback's line.
- `network.WLAN` has only the station interface (`STA_IF`); `AP_IF` raises `ValueError`.
- ADC2 Pins still read while Wi-Fi is on (on a real ESP32 they don't).
- `sdcard`, `os` and `open` use the pretend microSD card (ADR-0107): a FAT-like filesystem that lives in the Run and is empty at Reset. The **SD card** panel shows its files. Text you write waits in a 512-byte buffer until `flush()`, `close()` or the end of a `with`. There is no file system on the board itself, so `open` only works under a mounted card; the Pi-style board has no `sdcard` module.
- No `rp2` PIO, `esp32` module, `_thread` or `machine.reset()`. `Pin.irq`'s `hard` and `wake` arguments are accepted and make no difference.
- Whole numbers have no size limit (MicroPython's do too, with its long-int option); very large ones (over a few thousand digits) raise `OverflowError`.

## More boards (#279)

- **ESP-01-style module, D1 mini-style board (ESP8266).** The ESP-01-style module takes C only. The D1 mini-style board runs MicroPython with the ESP32-style board's `machine`, `network` and `urequests`, on GPIO numbers (`D4` is `Pin(2)`, whose blue LED is lit by `0`). `machine.deepsleep(ms)` stops the Program and floats the Pins; when the time is up the chip pulses GPIO 16 (`D0`) LOW. Only with `D0` wired to `RST` does that restart the Program, as on the real board. `machine.deepsleep()` with no time sleeps for ever.
- **ESP32-C3-style board.** As the ESP32-style board, on GPIO 0–10, 20 and 21 (ADC on 0–4, no touch Pins). Its blue LED is `Pin(8)`, lit by `0`. The **BOOT** button is GPIO 9 to GND with a pull-up: `Pin(9, Pin.IN).value()` is `0` while you hold the button's **BOOT** Stimulus during a Run.
- **Pico 2-style board.** As the Pico-style board. Its GPIO Pins take 5 V without harm, except GP26–GP28 (the ADC Pins), as on the RP2350.
- **Pi Zero-style board.** As the Pi-style board, with `requests` too: the board is on the pretend network from the moment it boots (its operating system joined Wi-Fi), so `requests.get` and `requests.post` work with no `network` code. It boots in 2 s.

## micro:bit-style board (`microbit`)

`from microbit import *` gives the whole module, as on a real micro:bit. The board's 5 × 5 LEDs, two buttons, accelerometer and compass are its own; you set the buttons, the tilt, a shake and the compass heading as Stimuli during a Run.

| Name | What it has |
| ---- | ----------- |
| `display` | `show(x, delay=400, wait=True, loop=False, clear=False)` for an `Image`, text, a number or a list of images; `scroll(text, delay=150, wait=True, loop=False)`; `set_pixel(x, y, 0…9)`, `get_pixel(x, y)`, `clear()`, `on()`, `off()`, `is_on()`. Brightness 9 is fully on; 1–8 dim the LED with PWM |
| `Image` | `Image.HEART`, `HAPPY`, `SAD`, `YES`, `NO`, `ARROW_N` … and the other built-in images; `ALL_CLOCKS`, `ALL_ARROWS`; `Image('09090:99999:99999:09990:00900')`; `Image(5, 5)`; `width()`, `height()`, `get_pixel`, `set_pixel`, `fill`, `invert`, `copy`, `shift_left/right/up/down` |
| `button_a`, `button_b` | `is_pressed()`, `was_pressed()`, `get_presses()` (on P5 and P11, LOW when pressed) |
| `accelerometer` | `get_x()`, `get_y()`, `get_z()`, `get_values()` (milli-g, from the tilt Stimuli), `get_strength()`, `current_gesture()`, `is_gesture(g)`, `was_gesture(g)`, `get_gestures()`: `'up'`, `'down'`, `'left'`, `'right'`, `'face up'`, `'face down'`, `'shake'` |
| `compass` | `heading()` (0–359, from the compass Stimulus), `get_x/y/z()`, `get_field_strength()`, `calibrate()`, `is_calibrated()`, `clear_calibration()` |
| `pin0` … `pin20` | `read_digital()`, `write_digital(v)`, `read_analog()` (0–1023, on P0–P4 and P10), `write_analog(0…1023)`, `set_analog_period(ms)`, `is_touched()` (P0–P2), `set_pull(pin.PULL_UP)` |
| other | `sleep(ms)`, `running_time()`, `temperature()` (the temperature Stimulus, °C) |

The big rings 0, 1 and 2 are `pin0`–`pin2`; 3V and GND are the supply. The board also has the Pico-style board's `machine` and `time` modules, and runs C: `pinMode(0, OUTPUT)` is ring 0.

## ESP32-CAM-style board (`camera`)

The ESP32-CAM-style board runs the ESP32-style board's modules, plus `camera`, the MicroPython esp32-camera driver's module. The camera sees the **picture** chosen in the board's Stimuli during a Run: one of a few built-in pictures (a wall, a face, a person, a red ball, a sunset, night and colour bars, ADR-0114).

```python
import camera

camera.init(0, format=camera.GRAYSCALE, framesize=camera.FRAME_96X96)
frame = camera.capture()
print(sum(frame) // len(frame))   # brightness, 0-255
```

| Call | What it does |
| ---- | ------------ |
| `camera.init(0, format=…, framesize=…)` | Starts the camera. Formats: `camera.JPEG` (the default), `GRAYSCALE`, `RGB565`. Sizes: `FRAME_96X96`, `FRAME_QQVGA` (160 × 120), `FRAME_QCIF`, `FRAME_HQVGA`, `FRAME_240X240`, `FRAME_QVGA` (320 × 240, the default), `FRAME_CIF`, `FRAME_VGA` |
| `camera.capture()` | The frame, as bytes: one byte a pixel in `GRAYSCALE`, two (big-endian) in `RGB565`. Before `init` it raises `OSError` |
| `camera.framesize(s)`, `camera.pixformat(f)` | Change the size or format |
| `camera.flip`, `mirror`, `quality`, `brightness`, `contrast`, `saturation`, `speffect`, `whitebalance` | Accepted; they change nothing here |
| `camera.deinit()` | Stops the camera |

The flash LED is `Pin(4)`; the red LED is `Pin(33)`, lit by `0`. Gaps: a `JPEG` frame has the right markers and a size that grows with the detail in the picture, but it is not a real image to decode. There is no camera library for C (the C subset has no pointers for `esp_camera_fb_get`), so the camera is Python only. The microSD slot is shown on the board but has no file system yet.

## Pi-style single-board computer (Python)

The Pi-style board sits on the Bench beside the breadboard; Wires plug onto its header Pins. Pins are numbered by BCM GPIO number, as gpiozero does: `LED(17)` is GPIO 17 (header pin 11). It works at 3.3 V. When the Run starts, it boots for 1.5 s (its status light flashes) and then runs its Program; the status light then stays on.

| Module     | What it has                                                                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `gpiozero` | `LED(17)`: `on()`, `off()`, `toggle()`, `blink(on_time=1, off_time=1)`, `value`, `is_lit`                                                  |
|            | `Button(2)` (pulled up; `pull_up=False` pulls down): `is_pressed`, `value`, `wait_for_press(timeout)`, `wait_for_release(timeout)`, `close()` |
|            | `button.when_pressed = f`, `when_released`, `when_activated` (the same as `when_pressed`), `when_deactivated`: `f()` (or `f(button)`) runs at each press or release; `None` stops it |
|            | `PWMOutputDevice(18, frequency=100)`: `value` 0–1, `on()`, `off()`, `toggle()`, `frequency`, `is_active`                                     |
|            | `Motor(forward=4, backward=14)`: `forward(speed)`, `backward(speed)`, `reverse()`, `stop()`, `value` −1–1                                     |
|            | `DistanceSensor(echo=24, trigger=23, max_distance=1, threshold_distance=0.3)`: `distance` (metres), `value`, `in_range`, `wait_for_in_range()`, `wait_for_out_of_range()` |
|            | `MotionSensor(4)`, `LineSensor(4)`: `motion_detected` / `line_detected`, `value`, `wait_for_motion()`, `wait_for_no_motion()`, `wait_for_line()`, `wait_for_no_line()` |
|            | `LightSensor(18, charge_time_limit=0.01)`: times an LDR charging a capacitor (about 1 µF) to read `value` 0–1, `light_detected`, `wait_for_light()`, `wait_for_dark()` |
|            | `Servo(17)` and `AngularServo(17, min_angle=-90, max_angle=90)`: `value` −1–1 (or `None` to let go), `angle`, `min()`, `mid()`, `max()`, `detach()`; 50 Hz pulses |
|            | `RGBLED(red=9, green=10, blue=11)`: `color` / `value` `(r, g, b)` each 0–1, `red`, `green`, `blue`, `on()`, `off()`, `toggle()`              |
|            | `Buzzer(3)`: `on()`, `off()`, `toggle()`, `beep(on_time, off_time, n)`, `is_active`; `TonalBuzzer(3)`: `play(note)` (`'A4'`, `440` or a `Tone`), `stop()`, `value`, `min_tone`, `max_tone` |
|            | `RotaryEncoder(a=17, b=18, max_steps=16, wrap=False)`: `steps`, `value` −1–1, `max_steps`, `wrap`, `when_rotated`, `when_rotated_clockwise`, `when_rotated_counter_clockwise`, `close()` |
|            | `MCP3008(channel=0)` (and `MCP3004`): `value` 0–1, `raw_value` 0–1023, `voltage`, read over SPI bus 0. The MCP3008 chip answers (#277): wire CLK to GPIO 11, DOUT to GPIO 9, DIN to GPIO 10 and CS to GPIO 8 (CE0, `device=0`) |
|            | `DigitalOutputDevice(17, active_high=True, initial_value=False)`: `on()`, `off()`, `toggle()`, `value`, `is_active`, `close()`; `DigitalInputDevice(4, pull_up=False)`: `value`, `is_active`. Bit-bang a 74HC595 or 74HC165 with these |
| `smbus2`   | `SMBus(1)` (also `import smbus`): `read_byte`, `write_byte`, `read_byte_data`, `write_byte_data`, `read_word_data`, `write_word_data`, `read_i2c_block_data`, `write_i2c_block_data`, `close()`, `with` |
| `spidev`   | `SpiDev()`: `open(0, 0)` (CE0, GPIO 8) or `open(0, 1)` (CE1, GPIO 7), `xfer`, `xfer2`, `readbytes`, `writebytes`, `max_speed_hz`, `mode`, `close()`, `with` |
| `luma`     | `luma.core.interface.serial`: `i2c(port=1, address=0x3C)`, `spi(port=0, device=0, gpio_DC=24, gpio_RST=25)`                                 |
|            | `luma.oled.device`: `ssd1306`, `ssd1309`, `sh1106` (128 × 64); `luma.lcd.device`: `st7735` (160 × 128), `ili9341` (320 × 240), `st7789` (over SPI) |
|            | devices: `clear()`, `show()`, `hide()`, `contrast(level)`, `width`, `height`, `size`, `bounding_box`, `mode`                                 |
|            | `luma.core.render.canvas(device)` in a `with` block: `point`, `line`, `rectangle`, `ellipse`, `polygon`, `text`, `textlength`, `textbbox`; shows when the block ends |
| `RPLCD`    | `RPLCD.i2c.CharLCD('PCF8574', 0x27, cols=16, rows=2)`: `write_string`, `clear()`, `home()`, `crlf()`, `cursor_pos`, `backlight_enabled`, `create_char`, `close()` |
| `serial`   | `Serial(port, baudrate=9600, timeout=None)`: `write(b'…')`, `read(n)`, `readline()`, `in_waiting`, `reset_input_buffer()`, `close()`         |
| `time`     | `sleep(s)`, `time()`, `monotonic()`, `perf_counter()`                                                                                        |
| `veml6070` | `VEML6070()` (or `VEML6070(None, "VEML6070_2_T")`): the UV sensor on the I2C Pins, GPIO 2 (SDA) and GPIO 3 (SCL), as on the Pico-style board |
| `bh1750`, `tcs34725`, `apds9960` (and `apds9960.const`), `ina219`, `max30102`, `pca9685`, `servo`, `mpr121` | As on the Pico-style board, but with no `i2c` argument (or `None`): `BH1750()`, `TCS34725()`, `uAPDS9960()`, `INA219(0.1)` (the second argument is `max_expected_amps`, as in pi-ina219), `MAX30102()`, `PCA9685()`, `Servos()`, `MPR121()`. Each uses the I2C Pins, GPIO 2 (SDA) and GPIO 3 (SCL) |
| `bmp280`, `bme280`, `sht31`, `ahtx0`, `sgp30` | As on the Pico-style board, with `None` (or nothing) for the bus: `BMP280(None)`, `BME280()`, `SHT31()`, `AHT20()`, `SGP30()`, on the I2C Pins, GPIO 2 (SDA) and GPIO 3 (SCL) |
| `mpu6050`, `adxl345`, `qmc5883l`, `vl53l0x` | As on the Pico-style board, but with no `i2c` argument (or `None`): `MPU6050()`, `ADXL345()`, `QMC5883L()`, `VL53L0X()`, on the I2C Pins. `mpu6050.mpu6050(0x68)` is m-rtijn's Pi driver: `get_accel_data(g=False)` and `get_gyro_data()` give dicts `x`, `y`, `z`; `get_temp()`, `get_all_data()`, `set_accel_range(r)` / `read_accel_range(raw=False)`, `set_gyro_range(r)` / `read_gyro_range(raw=False)`, `set_filter_range(r)`, with the `ACCEL_RANGE_…`, `GYRO_RANGE_…` and `FILTER_BW_…` constants |
| `hx711`   | As on the Pico-style board, with GPIO numbers for the pins: `HX711(clock, data)` (or `pd_sck_pin=`, `dout_pin=`) |
| `pcf8574`, `mcp23017`, `ads1x15`, `mcp4725` | As on the MicroPython boards, with `None` (or nothing) for the `i2c` argument: `PCF8574()`, `MCP23017(None, 0x21)`, `ADS1115(None, 0x48, 1)`, `MCP4725()`. Each uses GPIO 2 (SDA) and GPIO 3 (SCL). The 24LC256 EEPROM is reached with `smbus2`: `write_i2c_block_data(0x50, address >> 8, [address & 0xFF, …data])` writes, and after writing the two address bytes with `write_byte_data(0x50, address >> 8, address & 0xFF)`, `read_byte(0x50)` reads the next byte |
| `tsl2561`, `veml7700`, `as7341`, `mpu9250`, `bno055`, `paj7620`, `tfluna`, `ina226` | As on the Pico-style board, but with `None` for the bus (`BNO055(None)`, `VEML7700(i2c=None)`), on the I2C Pins, GPIO 2 (SDA) and GPIO 3 (SCL) |
| `mlx90614`, `amg88xx`, `scd4x` | As on the Pico-style board, but with no `i2c` argument (or `None`): `MLX90614()`, `AMG88XX(None)`, `SCD4X()`, on GPIO 2 (SDA) and GPIO 3 (SCL) |
| `max31865` | `MAX31865(8)`: the chip select's GPIO number, on the hardware SPI Pins; the other arguments as on the Pico-style board |
| `ir_rx.nec`, `ir_rx.print_error`, `ir_tx.nec` | IR remotes and IR messages, with GPIO numbers for the pins: see [IR remotes and IR messages](#ir-remotes-and-ir-messages) |
| `w1thermsensor` | DS18B20 probes as the kernel's `w1-gpio` driver reads them, on GPIO 4 with a 4.7 kΩ pull-up: `W1ThermSensor()` (the first probe) or `W1ThermSensor(sensor_id="0316a2795cff")`, `W1ThermSensor.get_available_sensors()`, `id` (the ROM code's serial in hex, high byte first), `get_temperature()` (°C) or `get_temperature(Unit.DEGREES_F)` (`Unit.DEGREES_C`, `DEGREES_F`, `KELVIN`), `get_temperatures([Unit.DEGREES_C, Unit.DEGREES_F])`, `exists()`. Each reading starts a conversion and waits 750 ms. No probe found (or no pull-up) raises `NoSensorFoundError`; a probe that stops answering, `SensorNotReadyError` (both also in `w1thermsensor.errors`) |
| `pyrf24`  | nRF24L01 radios with the RF24 library's Python binding: `RF24(22, 0)` (CE on GPIO 22, CSN on CE0; `1` for CE1), `begin()` gives `True` when the radio answers, `open_tx_pipe(b"1Node")`, `open_rx_pipe(1, b"1Node")`, `close_rx_pipe(pipe)`, `listen = True` / `False`, `channel`, `pa_level` (`RF24_PA_MIN` … `RF24_PA_MAX`), `data_rate` (`RF24_1MBPS`, `RF24_2MBPS`, `RF24_250KBPS`), `payload_size`, `dynamic_payloads`, `power`, `is_chip_connected`, `write(buf)` gives `True` when acknowledged, `available()`, `available_pipe()` gives `(bool, pipe)`, `read(length)` gives bytes, `set_retries(delay, count)`, `set_auto_ack(on)`, `flush_rx()`, `flush_tx()`. RF24's camelCase calls are there too: `openWritingPipe`, `openReadingPipe`, `startListening`, `stopListening`, `setChannel`, `setPALevel`, `setDataRate`, `setPayloadSize`, `isChipConnected` … The radio is on SPI bus 0 (GPIO 11, 10 and 9) and talks to C's `RF24` and MicroPython's `nrf24l01` set up the same way |

Serial ports: `/dev/ttyACM0` (or `/dev/ttyUSB0`) is the **USB link**: a Wire from the board's `USB` Pin to another board's `USB` Pin, such as a Mega-style board's, carries 5 V (so it powers that board) and serial both ways (ADR-0071). `/dev/serial0` (or `/dev/ttyS0`, `/dev/ttyAMA0`) is the UART on GPIO 14 (TX) and GPIO 15 (RX), which needs a common ground Wire. `read` and `readline` wait for bytes until `timeout` seconds (forever when it is `None`); a port the board doesn't have is an error that names it.

```python
import serial
import time

mega = serial.Serial('/dev/ttyACM0', 9600)
while True:
    mega.write(b'F')
    time.sleep(1)
```

### Gaps

- `RotaryEncoder` stands in for `rotary_irq`. The sensor and driver modules above (`bh1750` … `servo`, and `mpu6050` … `vl53l0x`) use the I2C Pins themselves.
- I2C (`smbus2`, luma's `i2c`, `RPLCD`) is bus 1 on GPIO 2 (SDA) and GPIO 3 (SCL), through the same simulated bus as C's `Wire`. With nothing answering at an address it raises `OSError: [Errno 121] Remote I/O error`, as on a Pi; another bus number raises `[Errno 2]`, and a closed bus `[Errno 9]`.
- `spidev` (and `MCP3008`, luma's `spi`) is SPI bus 0 on GPIO 11 (SCLK), GPIO 10 (MOSI) and GPIO 9 (MISO), through the same simulated SPI bus as C's `SPI` (ADR-0082): each transfer pulls its chip select (CE0 or CE1) LOW. With nothing answering, every byte read back is `0x00`, as on a Pi with nothing driving MISO.
- `Button`'s `when_pressed` and `when_released`, `when_activated` and `when_deactivated`, and `RotaryEncoder`'s `when_rotated` callbacks run as interrupt handlers (#225, ADR-0087), between statements of the main code.
- luma's `rotate=` must be 0, its text uses the C library's 6 × 8 font (no Pillow fonts or images), and `device.display(image)` is not there: draw with `canvas`.
- The header has no analog inputs, as on the real board: `machine.ADC` or an analog sensor wired straight to a GPIO Pin gives the error "The Pi-style board has no analog inputs: read this sensor through an ADC such as the MCP3008", and the Diagnosis panel points to such a sensor.
- No `onewire`, `ds18x20` or `max6675`: on a real Pi the kernel reads DS18B20 probes, and `w1thermsensor` reads them for you; the files under `/sys/bus/w1` aren't here, and the 1-Wire Pin is always GPIO 4. Read a MAX6675 with `spidev`: `xfer2([0, 0])` gives its 16 bits.
- No `RPi.GPIO`, files, networking or other Python libraries. The Wi-Fi, Bluetooth, HDMI and other USB sockets are shown only.

## IR remotes and IR messages

Both Python boards have micropython_ir's NEC modules (#234), which decode an IR receiver's OUT Pin edge by edge, as the real driver does from its Pin interrupt. On the Pi-style board, give a GPIO number where a MicroPython board takes a `Pin`.

```python
from machine import Pin
from ir_rx.nec import NEC_8
from ir_rx.print_error import print_error
import time

def key(data, addr, ctrl):
    if data == NEC_8.REPEAT:
        print("still held")
    else:
        print("key", hex(data), "from", addr)

ir = NEC_8(Pin(16, Pin.IN), key)
ir.error_function(print_error)
while True:
    time.sleep(1)
```

| Call                                   | What it does                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `NEC_8(pin, callback, *args)`          | Listens on `pin`; `callback(data, addr, ctrl, *args)` runs as an interrupt handler for each message                 |
| `NEC_16(pin, callback, *args)`         | The same, for 16-bit (extended NEC) addresses                                                                       |
| `data`                                 | The command (0–255), or `NEC_8.REPEAT` (−1) for a repeat code, with the last address                               |
| `ir.error_function(f)`                 | `f(code)` for a burst that went wrong (`BADSTART`, `BADBLOCK`, `BADREP`, `BADDATA`, `BADADDR`); `print_error` prints it |
| `ir.close()`                           | Stops listening                                                                                                     |
| `NEC(pin)` (from `ir_tx.nec`)          | Sends on `pin` (`Pin(17, Pin.OUT, value=0)`), for an infrared LED and a resistor                                    |
| `nec.transmit(addr, data)`             | Sends one NEC message (a 16-bit address above 255) and carries on at once; `validate=True` checks the ranges        |
| `nec.repeat()`                         | Sends a repeat code                                                                                                 |

As in C, the sending Pin is HIGH for each burst with the 38 kHz carrier implied (ADR-0091), and every IR receiver that is powered and not covered hears the message (ADR-0084).

## Clocks, GPS and RFID

These modules (#241) drive the DS1307 and DS3231 clocks, the NEO-6M GPS and the RC522 RFID reader. The clocks start at the real date and time the Run started (your computer's local time) and count at the Run's Time scale; the GPS gives UTC. See [the C subset](microcontroller-c-subset.md) for what each part does.

| Module       | What it has                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `machine`    | `RTC()` on the MicroPython boards: `datetime()` gives `(year, month, day, weekday, hours, minutes, seconds, subseconds)` (Monday is 0; subseconds are 0), and `datetime((…))` sets it; `init((…))` too. It starts at the Run's start, as a board whose clock was set over USB |
| `ds1307`     | `DS1307(i2c)`: `datetime()` and `datetime((year, month, day, weekday, hour, minute, second, 0))` as `RTC`, `halt()` (true when stopped), `halt(True)` / `halt(False)`, `square_wave(sqw=0, out=0)` (1, 4096, 8192 or 32768 Hz; 0 is off, with SQW at `out`) |
| `ds3231`     | `DS3231(i2c)`: `datetime()` and `datetime((…))`, `temperature()` (°C), `lost_power()`, `alarm(n, hour, minute, second=0)` (alarm 1 or 2 each day at that time, pulling INT/SQW low), `alarm_fired(n)`, `clear_alarm(n)`, `square_wave(freq)` (1, 1024, 4096 or 8192 Hz, or 0 for the alarms) |
| `micropyGPS` | `MicropyGPS(local_offset=0, location_formatting='ddm')` (also `'dd'`, `'dms'`): `update(char)` for each character read from the UART (it gives the sentence's name when one ends), `latitude`, `longitude` (`[degrees, minutes, 'N']` in `ddm`), `latitude_string()`, `longitude_string()`, `timestamp` (`[h, m, s]`), `date` (`[d, m, y]`), `date_string()` (`'s_mdy'`, or `'s_dmy'`), `satellites_in_use`, `satellites_in_view`, `hdop`, `altitude`, `speed` (`[knots, mph, km/h]`), `course`, `fix_stat`, `fix_type`, `valid`, `clean_sentences`, `crc_fails`, `char_count` |
| `mfrc522`    | On the MicroPython boards, danjperron's driver: `MFRC522(sck=18, mosi=19, miso=16, rst=22, cs=17, baudrate=1000000, spi_id=0)` (GPIO numbers): `request(reader.REQIDL)` gives `(stat, bits)`, `anticoll()` / `SelectTagSN()` give `(stat, uid)`, `PcdSelect(uid)`, `auth(reader.AUTHENT1A, block, key, uid)`, `read(block)` gives `(stat, 16 bytes)`, `write(block, data)`, `stop_crypto1()`, `halt()`, `init()`, `reset()`, `antenna_on()`, `tohexstring(list)`; `reader.OK`, `NOTAGERR` and `ERR` |

The Pi-style board has `ds1307`, `ds3231` and `micropyGPS` too, with no `i2c` argument (or `None`): the clocks are on GPIO 2 (SDA) and GPIO 3 (SCL). Its `mfrc522` is pimylifeup's: `MFRC522()` (`MFRC522_Request`, `MFRC522_Anticoll`, `MFRC522_SelectTag`, `MFRC522_Auth`, `MFRC522_Read`, `MFRC522_Write`, `MFRC522_StopCrypto1`) and `SimpleMFRC522()`: `read()` waits for a tag and gives `(id, text)`, `read_id()`, `read_no_block()`, `read_id_no_block()` and `write(text)` (blocks 8–10 of sector 2). The reader is on SPI bus 0 with CE0 (GPIO 8) and RST on GPIO 25.

A DS1307 needs 5 V, and its pull-ups would then put 5 V on a 3.3 V board's SDA and SCL. On these boards, use a DS3231, or a DS1307 module without pull-ups and a level shifter. This reads a DS1307 on a Pico-style board:

```python
from machine import I2C, Pin
import ds1307

ds = ds1307.DS1307(I2C(0, sda=Pin(4), scl=Pin(5)))
if ds.halt():
    ds.datetime((2026, 12, 11, 4, 9, 30, 0, 0))   # it lost its time: set it
    ds.halt(False)
print(ds.datetime())
```

The GPS needs its UART at 9600 baud: `UART(0, 9600, tx=Pin(0), rx=Pin(1))` (the baud rate may be the second argument or `baudrate=`).

## Interrupts and timers

`Pin.irq`, `Timer` and `micropython.schedule` on the Pico-style board, and gpiozero's `when_pressed` callbacks on the Pi-style board, all run your function as an **interrupt handler**:

```python
from machine import Pin, Timer
import time

count = 0

def on_pulse(pin):
    global count
    count += 1

def report(timer):
    print(count)

Pin(15, Pin.IN, Pin.PULL_UP).irq(handler=on_pulse, trigger=Pin.IRQ_FALLING)
Timer(mode=Timer.PERIODIC, period=1000, callback=report)
while True:
    time.sleep(1)
```

- The handler runs at the edge's own simulated time (or the timer's), between two statements of your Program: the Program stops where it is, the handler runs to its end, then the Program carries on. A `time.sleep` it was in still ends when it was due.
- When the Program is busy (no `sleep`), it runs ahead of the rest of the Circuit in batches; an edge in a batch runs the handler after the statements already done, up to a batch (about 1 ms) later.
- Only one handler runs at a time. One asked for while another runs waits for it; a Pin's or Timer's second request while it waits is the same request.
- Handlers still run after the Program's last line, as on a real MicroPython board: a Timer can blink an LED with nothing after it.
- A handler may call your functions and use `global` variables, Pins and `print`. An exception it doesn't catch stops the Program (a `try` in the code it interrupted doesn't catch it).
- On the real Pi, gpiozero runs callbacks on another thread; here they run between statements in the same way.

## Shields

Shields (the motor shield, LCD keypad shield, sensor shield and prototyping shield) stack only onto Uno- and Mega-style boards, and those boards take C, not Python. So there is no Python module for a Shield: use `AFMotor`, `LiquidCrystal` and `analogRead(A0)` in C (see [the C subset](microcontroller-c-subset.md#afmotor-the-motor-shield)). The parts on them are the same as the loose parts, so on a Python board you drive them the usual way: an L293D with `Pin` and `PWM`, a 16×2 LCD with `gpio_lcd`, and a resistor-ladder keypad with `ADC`.

## How this differs from real Python

- Your own classes, dictionaries and the other features in the table above are not there.
- Statements all take the same time (1 µs); real boards run some much slower.
- Memory is not limited the way it is on a real board.
- The REPL has no tab completion, history or paste mode; type or paste one line at a time.
