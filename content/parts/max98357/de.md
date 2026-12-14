<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MAX98357** ist ein kleiner Klasse-D-Verstärker mit einem I2S-Eingang. Ein Board schickt ihm Ton als Zahlen, Sample für Sample, über drei Leitungen: den Bittakt (**BCLK**), den Links-rechts-Takt (**LRC**, auch Wortauswahl genannt) und die Daten (**DIN**). Der Chip macht aus den Zahlen wieder Ton und treibt einen Lautsprecher mit 4 bis 8 Ω mit bis zu 3 W, ohne weitere Bauteile und ohne analoge Verdrahtung, die Brummen auffangen könnte.

Er sitzt auf einer kleinen Platine mit einer siebenpoligen Stiftleiste (LRC, BCLK, DIN, GAIN, SD, GND und Vin) und einer zweipoligen Schraubklemme für den Lautsprecher. Er läuft mit 2,5 bis 5,5 V. **SD** wählt über seine Spannung, was er abspielt: offen den Durchschnitt aus linkem und rechtem Kanal; an Vin den linken; über einen Widerstand den rechten; an GND schaltet er sich aus. **GAIN** legt die Lautstärke fest: offen sind es 9 dB, an GND 12 dB, an Vin 6 dB, und über 100 kΩ an GND oder Vin 15 dB oder 3 dB.

Er passt zu ESP32-Projekten, die sprechen oder Töne abspielen: Alarme, Soundeffekte, Sprache und Internetradio. BCLK und LRC dürfen nicht vertauscht werden, und DIN geht an den Pin, auf dem das Board sendet.
