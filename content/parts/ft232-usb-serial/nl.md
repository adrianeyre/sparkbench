<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **FT232 USB-seriële module** verbindt de seriële pinnen van een board met de computer, net als een CH340. Zijn pinnen staan in de standaard FTDI-volgorde: GND, CTS, VCC, TXD, RXD, DTR.

TXD gaat naar RX van de chip, en RXD gaat naar zijn TX. Verbind de aardes.

DTR wordt laag als de computer de poort opent. Via een condensator van 100 nF kan hij een Arduino-achtige chip resetten, zodat die zijn programma opnieuw start.

Stel in zijn instellingen de baudrate in zodat die past bij het programma.
