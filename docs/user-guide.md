# Using Sparkbench

A tour of the app for people using it, not building it. The words in **bold** are the app's own labels. The [Glossary](../GLOSSARY.md) defines the terms (Bench, Board, Component, Wire, Run …).

## Your first Circuit

The quickest start is the first Mission: open **Missions** and press **Start** on _Light an LED_. To build it yourself instead:

1. Open the **Bench** (the first item in the navigation bar). The first time, a short tour shows you around; **Help → Take the tour** replays it, and **Help → Keyboard controls** lists every key. While the Bench is empty, a **Start building** card says what to do first and offers **Try a Mission** or **Open a Template**.
2. In the **Parts** drawer on the left, drag a **Battery**, a **Resistor** and an **LED** onto the breadboard. You can also tap a Component and then tap the board, or press Enter on it to place it with the keyboard.
3. Wire them into one loop: battery + → resistor → LED's long leg (anode), LED's short leg (cathode) → battery −. Click a free Hole to start a Wire, click the Bench to add bends, and click the end Hole to finish it.
4. Press **Run** (or Space). The LED glows. Select the resistor and change its value in the **Properties** panel to see the LED dim or brighten.
5. Take the resistor out and press **Run** again. The LED burns out, and **Explain** says why.

## The Bench

![The Bench with its Run bar, tools bar, Parts drawer and Properties panel](images/bench.png)

| Area                       | What it holds                                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Run bar** (top)          | **Run**/**Pause**, **Step**, **Reset**, the **Time scale**, photo and video capture, full screen, and the **Bench**, **Schematic** and **PCB** views                          |
| **Tools bar**              | Build (**Add wire**, **Rotate**, **Duplicate**, **Delete**), file (**Undo**, **Redo**, **Saves**, **Templates**, **Export JSON**, **Import JSON**, **Share link**) and measure tools |
| **Parts** drawer (left)    | Every Component, grouped, and every Wire colour, with search and favourites                                                                                                  |
| **Properties** panel (right) | The selected Component's or Wire's Settings, live readings, and the Bench's own options                                                                                     |
| **Camera dock**            | Camera presets (3/4, top, front, bottom), camera moves, keyboard help, **Hide wires**, **Ghost board** and **Pin callouts**                                                 |
| **Status bar** (bottom)    | Whether the Circuit is running, the simulated time and what the Bench is doing                                                                                                |

Drag the inner edge of the Parts drawer or the Properties panel to widen it, or narrow it back to its default width. Their **«** and **»** buttons fold them away. On a phone, **Parts** and **Properties** float at the foot of the Bench and open as sheets, and the site's policies and version are under **Help** (on other pages they are at the end of the page). Buttons that show only an icon name themselves in a tooltip when you point at them or reach them with the keyboard. When **Run** finds something worth checking, **Before you run** opens in a column beside the Bench.

### Building

- The Parts drawer's groups fold open and closed; it remembers which you left open. Searching opens every group with a match.
- Drag a Component to move it; the pointer turns into a hand over anything you can pick up.
- Point at a Component, Wire or Board on the Bench to see its name in a tooltip.
- Selecting a Component on the Bench highlights it in the Components list, and choosing it in the list selects it on the Bench.
- Drag either end of a Wire to move that end to another Hole or Pin.
- Drag the end of a Component's Pin (a battery's lead, a resistor's leg, an IC pin) to put it in another free Hole. The body stays where it is and the lead bends over to the new Hole. Moving or turning the Component takes it along; turning straightens its leads again.
- The **Wires** group in the Parts drawer lists every Wire colour, each with its own pattern. Drag one onto a Hole to start a Wire there, or pick one and click each end: every Wire you draw is that colour until you turn the Wire tool off.
- Select a Component (on the Bench or in the Properties panel's Components list) or a Wire, and press **Delete** to remove it. The bin buttons beside each Component and Wire in the Properties panel remove them too.

### Measuring

- **Explain** shows the voltage, current and power at whatever you point at, and why a Fault happened.
- **Multimeter** measures DC volts, DC amps, ohms or continuity between two probes.
- **Oscilloscope** shows two channels over time, with a trigger.
- **Live graphs** plot any value while the Circuit runs.
- **Why isn't it working?** checks the Circuit for common mistakes (open loops, a missing resistor, reversed parts).

### Other views

- **Schematic** draws the same Circuit as a circuit diagram you can download.
- **PCB** shows an illustrative printed circuit board for it.
- A **microcontroller** board opens a code editor (a small subset of C) and a serial monitor. Your program is checked before each Run.

### Microcontroller boards

The **Microcontrollers** group in the Parts drawer has the **Nano-style**, **Uno-style**, **Mega-style**, **ESP32 DevKit-style**, **ESP32-S3 DevKitC-style**, **NodeMCU-style**, **Pico-style**, **Pico W-style** and **Blue Pill-style** boards. The Nano-, ESP32-, ESP32-S3-, NodeMCU-, Pico-, Pico W- and Blue Pill-style boards plug into the breadboard. The Uno- and Mega-style boards sit on the Bench beside it: drag a Wire from a Hole to one of their header sockets. The ESP32, ESP32-S3, NodeMCU, Pico, Pico W and Blue Pill boards run at 3.3 V, so put a **level shifter** between them and a 5 V board. The Pico-, Pico W-, ESP32- and ESP32-S3-style boards also run **MicroPython**: pick the language in the code panel ([Python subset](microcontroller-python-subset.md)). The boards with Wi-Fi (ESP32, ESP32-S3, NodeMCU and Pico W) reach a pretend network that never leaves your browser. A board's serial pins (TX and RX) can talk to another board's ([C subset](microcontroller-c-subset.md#serial-between-boards)).

#### Pin callouts

Press **Pin callouts** (beside **Hide wires** and **Ghost board**) to label every board Pin that is wired to a Component with the name your Program uses for it, and the Component Pin it reaches: **D7 → Trigger** on an Uno- or Nano-style board, **GPIO 5 → Trigger** on an ESP32, **GP15** on a Pico, **GPIO17** on a Pi, **D5** on a NodeMCU and **PA0** on a Blue Pill. A Pin counts as wired when it is in the same Net, through Wires or a breadboard strip. A dashed leader line runs to the board Pin (marked by a square) and a solid one to the Component Pin (marked by a ring). Labels move aside so they never cover each other, follow the camera, and stay sharp at every Quality level. The **Schematic** shows the same names as net labels on the Nets. Callouts only label the Circuit: they never change it or end a Run. Your choice is remembered on this device, and some Mission Steps and Lessons switch callouts on while you need them.

A board's Program can have more than one file. Above the code editor, a tab shows each file: `main.py` or `main.cpp` runs first, and **New file**, **Rename** and **Delete** add and change the others (a Python module such as `mylib.py`, or a C `.cpp` file or `.h` header). An error names its file and line, and choosing it opens that file. On a Python board, once the Program ends the **Serial monitor** becomes the board's REPL: type a line of Python and press **Send** to run it in the Program's names, or type `help()` ([Python subset](microcontroller-python-subset.md#the-repl), [C subset](microcontroller-c-subset.md#programs-of-several-files)).

Select a board and press **F** to step through its parts (the chip, the USB socket, the regulator and more); each is named and explained. In the **Library**, each board's datasheet shows it in 3D with labels you can switch on, and **Compare boards** sorts them by chip, logic voltage, memory or pins.

#### Serial plotter

The **Serial plotter** draws the numbers a board prints as live lines on a graph, beside the Serial monitor. Open the Serial monitor and press **Serial plotter**. Each line your program prints is one point: print numbers separated by spaces, commas or tabs, such as `Serial.println(value)` in C or `print(a, b)` in Python. Name a value with `label:value`, for example `Serial.print("temp:"); Serial.println(t);`; unnamed values are called "value 1", "value 2" and so on. Lines with words in them are skipped.

- Each series has its own colour and dash pattern, and the legend shows its latest value.
- The **Y axis** scales itself (**Auto**), or choose **Fixed** and type a **Min** and **Max**.
- **Pause** holds the picture while numbers keep arriving; **Clear plot** empties it. A new Run or Reset clears it too. The last 500 points are kept.
- **Data table** shows the most recent points as a table, which screen readers can read.
- With more than one board, it plots the board chosen in the Serial monitor's **Send to** list.

### Value chips

Some sample Programs (in Templates such as **Uno-style board blink**, **ESP32 blink**, **Knob dimmer**, **Servo follows the knob** and **Blue Pill-style night light**, and in the **Blink on the Uno-style board** Mission) mark a few values as **value chips**: a delay, an angle, a threshold or an on/off level. A value chip has a dashed outline and a dotted underline in the code.

- Click a chip, or put the cursor in it and press **Alt+Enter**, to open a small control: a slider with an exact-value box for a number, a colour swatch, a list of choices, or an on/off switch. The code changes as you move it, so **Undo** takes it back and the Program is checked again. **Esc** or **Done** closes the control and puts you back in the code.
- Hover a chip and the Component it changes gets a ring on the Bench. Hover that Component on the Bench and its chips get a solid outline in the code.
- You can still type over a chip's value. If what you type is no longer a value the chip understands (or it's outside its range), the chip quietly turns back into plain text.
- Chips are kept in your saves and JSON exports. A share link keeps the Program but leaves the chips out, to stay short.

The **Pi-style single-board computer** runs Python ([Python subset](microcontroller-python-subset.md#pi-style-single-board-computer-python)). Its gpiozero classes drive LEDs, buttons, servos, buzzers and RGB LEDs and read distance, motion, line, light and rotary encoder sensors; `smbus2` and luma talk to I2C devices and OLED screens on GPIO 2 and 3. Its code panel has **Examples** to start from: a distance alarm, a screen that says hello and a servo sweep. It has no analog inputs, so wire an analog sensor through an ADC chip such as the MCP3008; **Why isn't it working?** points out an analog sensor wired straight to one of its Pins.

### Keeping and sharing Circuits

- The Bench saves itself as you work, and **Saves** keeps named copies on this device.
- **Templates** start you off with a finished Circuit: more than 200 of them, grouped by topic, with a search box (a flasher, a night light, a traffic light, logic gates, op-amp amplifiers and more).
- **Share link** puts the whole Circuit inside a link. Anyone who opens it gets their own copy, and nothing is uploaded.
- **Export JSON** and **Import JSON** move Circuits between devices as files.
- An **Embed** link shows a read-only Bench inside another web page, with Run, Reset and a **Remix** button.

### Keyboard

Click the Bench first. **Settings → Keyboard shortcuts** lists them all; the main ones are:

| Keys                              | Does                                             |
| --------------------------------- | ------------------------------------------------ |
| W A S D or arrow keys             | Pan                                              |
| Q / E, Page Up / Page Down, + / − | Rotate, tilt, zoom                               |
| Space                             | Run or Pause                                     |
| Tab                               | Select the next Component                        |
| R, Delete, Ctrl+D, Esc            | Rotate, remove, duplicate, deselect              |
| H, then arrows and C or Enter     | Show the Hole cursor, move it, start a Wire       |
| P, then M, arrows and Enter       | Focus a Pin, then move it to another Hole        |
| F, Shift+F                        | Step through the selected board's parts          |
| I                                 | Go to the Parts list                             |
| Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y    | Undo, redo                                       |

## Missions

![Missions](images/missions.png)

Each Mission is a short build in Steps. The Mission panel says what to do; when a Step needs it, press **Run** and the Step is checked. **Hint** points you in the right direction, and **Go deeper** explains the electronics. Finishing a Mission unlocks the next, and **Print sheet** makes a worksheet of any Mission.

## Lessons

![Lessons](images/lessons.png)

Lessons are grouped by topic, with your progress on each. A Lesson has four tabs: **Overview**, **Components**, **Circuit** (a live Bench you can run and change) and **Maths**, whose numbers follow the Circuit. **Try it out** links to a related Mission or Quiz.

## Quiz

![Quiz](images/quiz.png)

- **Find the part:** spot each kind of Component on a real breadboard.
- **Resistor colour bands:** read a value from four bands (type it as 4.7k, 4k7 or 4700).
- **Spot the fault:** each Circuit has one mistake to find.
- **Predict the output:** guess a voltage or current, then run the Circuit to see how close you were.
- **Find the parts:** click each named part on a microcontroller board, in 3D.
- **Rebuild the board:** put a board's parts back from the tray, the right way round, and solder them. Your best time is kept.

Your best score is kept. With **Exam mode** on, hints and live values are hidden everywhere and you can set a timer.

## Library

![Library](images/library.png)

Search or sort every Component by its key specs, open its datasheet (pinout, ratings, Settings and typical use), decode a resistor's colour bands, or press **Place on Bench**. The [Component catalogue](parts/README.md) has the same parts outside the app, each with a picture of its 3D model and its full description.

## Settings

Sound (off until you turn it on), **Reduce motion**, the mode (**System**, **Light**, **Dark**; System follows your device), the theme (**Workshop bench**, **Blueprint**, **Circuit board**, **Copper**, **Ultraviolet**, **Graphite**; each has a light and a dark version), quality (**Low**, **Medium**, **High**), language, and the keyboard shortcuts. **Reset progress…** clears completed Missions, Lessons and Quizzes and your badges on this device; saved Circuits are kept.

## Installing and offline use

In Chrome or Edge choose **Install** in the address bar, on iOS choose **Share → Add to Home Screen**, and on Android choose **Install app**. Once the site has loaded once, it works offline; when a new version is ready, Sparkbench offers to reload.
