<!-- Mission 332. Words only: the circuit and checks are in make-a-voltage-then-measure-it.json. -->

## title

Make a voltage, then measure it

## summary

A lab bench needs a voltage it can set, and a meter to check it. An MCP4725 turns a number into a voltage, and an ADS1115 reads it back finely.

## complete

The ADS1115 reads about 2.5 V. The MCP4725 turned the number 2048 into half of 5 V. The ADS1115 turned that voltage back into a number, in much finer steps than the board’s own A0.

## step:add-dac

The board has a **C** Program for both modules. Select the board to read it.

Add the **MCP4725 DAC module**. Wire **VCC** to **5V** and **GND** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. Press **Run**: the Program sets **OUT** to 2.5 V.

## step:add-adc

Now measure it. Add the **ADS1115 ADC module**. Wire **VCC** to **5V**, **GND** to **GND**, **SDA** to **A4** and **SCL** to **A5**. Then wire its **A0** to the DAC’s **OUT**. Press **Run** and open the **Serial monitor**: it reads about 2.5 V.

## hint:needs-dac

Drag an **MCP4725 DAC module** from the **Parts** drawer onto the breadboard.

## hint:dac-not-powered

Wire the DAC’s **VCC** to **5V** and its **GND** to **GND**.

## hint:dac-bus-not-wired

Wire the DAC’s **SDA** to **A4** and its **SCL** to **A5**.

## hint:dac-not-set

**OUT** isn’t at 2.5 V yet. Press **Run**. If the Serial monitor says “No MCP4725 found”, check SDA and SCL.

## hint:needs-adc

Drag an **ADS1115 ADC module** from the **Parts** drawer onto the breadboard.

## hint:adc-not-powered

Wire the ADC’s **VCC** to **5V** and its **GND** to **GND**.

## hint:adc-bus-not-wired

Wire the ADC’s **SDA** to **A4** and its **SCL** to **A5**. Both modules share the same two wires.

## hint:adc-not-on-out

Wire the ADC’s **A0** to the DAC’s **OUT**.

## hint:no-reading

The Serial monitor doesn’t show a reading yet. Press **Run** again: the Program looks for the ADS1115 only when it starts.

## deeper:two-addresses

Both modules share SDA and SCL. They can, because each has its own address: the MCP4725 answers to 0x62 and the ADS1115 to 0x48.

## deeper:steps

The MCP4725 has 4096 steps, about 1.2 mV each at 5 V. The ADS1115 has 65536 steps across its range, so it can tell apart voltages far closer together than the board’s own 1024-step A0.
