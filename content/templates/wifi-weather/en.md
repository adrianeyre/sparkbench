<!-- Template. Words only: the Circuit is in wifi-weather.json. -->

## title

Wi-Fi weather station

## summary

An ESP32-style board posts its DHT22 temperature to a pretend server; a NodeMCU-style board reads it back and lights an LED when it is warm. Nothing leaves your browser.

## run

Press **Run** and open the **Network monitor** to see each POST and GET. Raise the DHT22 **Temperature** above 25 °C: the NodeMCU LED lights.
