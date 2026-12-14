<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Pro Micro-achtig board** is een klein board van 5 V, gebouwd rond de ATmega32U4. Anders dan bij de meeste boards heeft zijn chip ingebouwde USB, dus het heeft geen USB-naar-seriëlechip nodig.

Daardoor kan het doen alsof het een **USB-toetsenbord of -muis** is. Met de bibliotheken Keyboard en Mouse kan een programma tekst typen en toetsen indrukken op de computer, of de aanwijzer bewegen en klikken. Kijk wat het typt in de nepcomputer.

Zijn seriële poort is de USB zelf; de pinnen TXO en RXI zijn een tweede poort, Serial1. Zijn twee leds tonen USB-verkeer; de RX-led op pin 17 brandt als de pin LOW is.
