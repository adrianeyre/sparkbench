<!-- Mission 231. Words only: the circuit and checks are in swipe-a-gesture-sensor.json. -->

## title

Swipe a gesture sensor

## summary

An APDS-9960 sees a hand swipe past it. A board turns each swipe into a lit LED.

## complete

Your gesture sensor works. The APDS-9960 has four tiny light sensors that see a hand pass. The board asks it over I2C which way the hand went, prints the answer and lights that LED. It runs on 3.3 V, so its VCC joins the board’s 3V3 Pin.

## step:add-sensor

Add an **APDS-9960 gesture sensor**. Its VCC goes to the board’s **3V3** Pin, **not** the 5V Pin, which could damage it. Its GND goes by the black wire, its SDA to **A4** and its SCL to **A5**.

## step:swipe-left

Press **Run**. Select the sensor and press **Swipe left**. The board prints Left and the yellow LED lights.

## tip:swipe-left

Press **Run**, then select the sensor and press **Swipe left**.

## hint:needs-sensor

Drag an **APDS-9960 gesture sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-3v3

The sensor’s VCC must share a column with the board’s **3V3** Pin.

## hint:gnd-not-to-minus

The sensor’s GND must share a column with the black wire.

## hint:sda-not-on-a4

The sensor’s SDA must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The sensor’s SCL must share a column with the board’s **A5** Pin.

## hint:no-swipe

The board has not seen a swipe. Press **Run**, then press **Swipe left**.

## hint:left-lit

The yellow LED current is not right yet.

## hint:no-swipe-seen

The yellow LED is dark. Press **Run**, select the sensor and press **Swipe left**.

## deeper:more-than-gestures

The APDS-9960 does four jobs. It reads gestures, how close a hand is, the colour in front of it, and the room light. Each is a separate Stimulus on the part. This Mission only uses the gestures.
