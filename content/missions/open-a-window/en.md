<!-- Mission 325. Words only: the circuit and checks are in open-a-window.json. -->

## title

Open a window

## summary

An SGP30 smells the air for carbon dioxide and fumes. Build a meter with a green LED for fresh air and a red one for stuffy.

## complete

Your air meter works. The SGP30 measures gases from paint, cooking and breath, and estimates the carbon dioxide, eCO₂, from them. Above 1000 ppm, the red LED says it is time to open a window.

## step:add-sensor

Add an **SGP30** air quality sensor. Its **VIN** goes to the board’s **5V** Pin and its **GND** by the black wire. Then **SDA** to **A4** and **SCL** to **A5**.

## step:fresh-air

Press **Run** and open the **Serial monitor**. The sensor warms up for 15 seconds and reads 400 ppm, like fresh air outside. The green LED lights.

## step:stuffy-air

Wait until the warm-up is over. Then select the sensor and raise its **eCO₂** to 1500 ppm, like a full classroom. The red LED lights.

## tip:fresh-air

Press **Run** and wait for the warm-up.

## tip:stuffy-air

Keep it running, then select the sensor and raise its **eCO₂**.

## hint:needs-sensor

Drag an **SGP30** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vin-not-on-5v

The SGP30’s **VIN** must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The SGP30’s **GND** must share a column with the black wire.

## hint:sda-not-on-a4

The SGP30’s **SDA** must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The SGP30’s **SCL** must share a column with the board’s **A5** Pin.

## hint:no-reading

The board has printed no eCO2 reading. Check that **SDA** and **SCL** are not swapped, then press **Run**.

## hint:fresh-lit

The green LED current is not right yet.

## hint:not-fresh

The green LED is dark. Check that the sensor’s **eCO₂** is back at 400 ppm, and press **Run**.

## hint:stuffy-lit

The red LED current is not right yet.

## hint:not-stuffy

The red LED is dark. Wait for the 15-second warm-up, then raise the sensor’s **eCO₂** above 1000 ppm.

## deeper:estimated-co2

The SGP30 does not count carbon dioxide directly. It measures hydrogen and other gases that people breathe out along with it, and works out an estimate. That is why it is called eCO₂: equivalent CO₂.

## deeper:baseline

The sensor keeps track of the cleanest air it has seen, called its baseline. It needs a reading every second to do that. Real projects save the baseline, so the sensor doesn’t have to learn it again after a restart.
