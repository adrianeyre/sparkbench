<!-- Mission 238. Words only: the circuit and checks are in find-a-heartbeat.json. -->

## title

Find a heartbeat

## summary

A MAX30102 shines light into a fingertip and watches it dim with every heartbeat. A board counts the beats.

## complete

Your heart-rate monitor works. Blood absorbs more light each time the heart pushes it through your finger. The MAX30102 sends the light readings to the board over I2C. The board finds the dips, times the gap between them and prints the beats per minute.

## step:add-sensor

Add a **MAX30102 heart-rate sensor**. Its VIN goes to the board’s **5V** Pin and its GND by the black wire. Its SDA goes to **A4** and its SCL to **A5**.

## step:put-a-finger-on

Press **Run** and open the **Serial monitor**. Select the sensor and turn on **Finger on the sensor**. After a few beats the board prints the beats per minute.

## tip:put-a-finger-on

Press **Run**, then select the sensor and turn on **Finger on the sensor**.

## hint:needs-sensor

Drag a **MAX30102 heart-rate sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vin-not-to-5v

The sensor’s VIN must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The sensor’s GND must share a column with the black wire.

## hint:sda-not-on-a4

The sensor’s SDA must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The sensor’s SCL must share a column with the board’s **A5** Pin.

## hint:no-beats

The board has not found a beat yet. Press **Run**, turn on **Finger on the sensor** and wait a few seconds.

## deeper:red-and-infrared

The MAX30102 has a red LED and an infrared LED. Blood that carries oxygen absorbs them differently. Comparing the two readings can show how much oxygen the blood carries. This Mission only counts beats from the infrared light.
