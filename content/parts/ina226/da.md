<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA226** er en strøm- og effektmåler. Strømmen løber fra IN+ til IN− gennem en shuntmodstand på 0,1 Ω på printet, og chippen måler den lillebitte spænding over den (2,5 µV pr. tælling). Den måler også spændingen på VBUS, op til 36 V (1,25 mV pr. tælling), og ganger dem sammen for at give effekten.

Printet har otte ben: VCC, GND, SCL, SDA, ALE (alarm), VBS, IN+ og IN−. Det kører på 2,7 V til 5,5 V og svarer fra fabrikken på I2C-adresse 0x40; loddepuderne A0 og A1 vælger andre. Forbind VBS til IN− for at holde øje med belastningens egen forsyning. ALE går lav, når en måling passerer en grænse, som boardet sætter.

Den passer til batterimonitorer, solcelleladere og til at måle, hvor meget strøm et projekt bruger.
