<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC4067** er en analog multiplekser med seksten kanaler, her på et lite breakout-kort. Fire adresselinjer, S0 til S3, velger én av kanalene C0 til C15 og kobler den til SIG, i begge retninger. Én analog pinne kan da lese seksten knotter, glidere eller sensorer, én om gangen.

Kortet har de seksten kanalpinnene langs den ene kanten og SIG, S3, S2, S1, S0, EN, VCC og GND langs den andre. Det går på 2 til 6 V. EN må være lav for at en kanal skal være på. Hver bryter er omtrent 70 Ω når den er på ved 5 V.

For å lese kanal 5 setter du S0 høy, S1 lav, S2 høy og S3 lav (5 binært), og leser så SIG.
