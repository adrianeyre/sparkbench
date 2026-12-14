<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i ESP32-CAM-stil** er et 3,3 V-ESP32-Wi-Fi-board med et lille kamera ovenpå. Under en kørsel vælger du billedet foran kameraet, og dit MicroPython-program læser det med modulet `camera`, f.eks. for at opdage, når noget ændrer sig.

Det har en meget kraftig hvid blitz-LED på GPIO 4 og en plads til microSD-kort. Kortpladsen bruger GPIO 2, 4 og 12 til 15, så de ben er optaget, når et kort er i brug. Det har intet eget USB-stik: et rigtigt programmeres gennem en USB-til-seriel-adapter på dets U0T- og U0R-ben.

Brug det til kameraprojekter: tænd et lys, når nogen dukker op, eller send en besked over Wi-Fi. I Sparkbench er netværket et foregivet netværk inde i din browser.
