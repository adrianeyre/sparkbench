<!-- Mission 114. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

A Wi-Fi weather node

## summary

Send temperature readings over pretend Wi-Fi from the NodeMCU-style board, and watch them arrive in the Network monitor.

## complete

Your weather node is online. Its readings travel over Wi-Fi to a server, like a smart home sensor. Nothing left your browser: the network is pretend.

## step:add-sensor

The **NodeMCU-style board** has Wi-Fi built in. Its Program joins a pretend network, then sends the temperature to a server every two seconds. Select the board to read it.

Add a **DHT22**. Wire its **VCC** to **3V3**, its **DATA** to **D2** and its **GND** to **GND**.

## step:run-it

Press **Run** and open the **Network monitor**. The board joins the network, then each reading shows up as a **POST** to **/weather**, with the temperature in it.

## tip:run-it

Press **Run**, then open the **Network monitor** to see what the board sends.

## step:warm-it

Now warm the room. Select the **DHT22** and set its **Temperature** to **30**. The next POST carries **t=30.0**.

## tip:warm-it

Select the DHT22 and set **Temperature** to **30** while it runs.

## hint:sensor-not-wired

The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **D2** and **GND** to **GND**. Leave its third pin empty.

## hint:nothing-sent

Nothing has reached the server yet. Keep it running: joining the network takes a moment. Open the **Serial monitor** to see what the board says.

## hint:not-warmer

Set the DHT22 **Temperature** to exactly **30**, then wait for the next POST.

## deeper:post

A POST sends data to a server. Here the body is `t=` and the temperature, and the server answers with a code: 200 means it was stored. A real weather node would send to a server on the internet. Sparkbench keeps it all inside your browser.
