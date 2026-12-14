<!-- Template. Words only: the Circuit is in w5500-ethernet-post.json. -->

## title

Ethernet with a W5500

## summary

A board joins the pretend network through a W5500 Ethernet module on SPI: it gets an address, then sends its dial’s reading to the pretend server every five seconds. It writes each web request itself.

## run

Press **Run** and open the **Serial monitor** and the **Network monitor**: the address prints, then each POST appears. Select the module and untick **Ethernet cable plugged in**, then Run again.
