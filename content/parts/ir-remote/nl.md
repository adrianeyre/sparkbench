<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **IR-afstandsbediening** is een kleine handheld afstandsbediening met 21 toetsen. Een knoopcel erin geeft stroom, en een infraroodled aan de punt zendt het licht uit. Hij ligt op de werkbank naast het breadboard, zonder iets om aan te sluiten.

Houd tijdens het draaien een toets ingedrukt en de afstandsbediening stuurt het **IR-bericht** van die toets in NEC-code. Het bericht bevat de instelling **Adres** van de afstandsbediening (0 tenzij je die verandert) en de opdracht van de toets. Blijf indrukken en hij stuurt elke 108 ms een korte herhaalcode, tot je loslaat. Elke IR-ontvanger die niet is afgedekt, hoort het.

Je kunt op de toetsen klikken of tikken, of het toetsenbord gebruiken terwijl de afstandsbediening is geselecteerd. De cijfers zijn 0 tot 9, en de andere toetsen hebben letters: houd de muis boven een toets om de sneltoets te zien.

Elke toets stuurt zijn eigen opdrachtnummer, hetzelfde als een gewone afstandsbediening uit een set. Power is 0x45, Mode 0x46 en Mute 0x47. Volume zachter is 0x44, Omhoog 0x40 en Volume harder 0x43. Links is 0x07, OK 0x15 en Rechts 0x09. Omlaag is 0x19 en Terug 0x0D. De cijfers zijn 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 en 9 = 0x4A.

Gebruik hem om kleuren op een lamp te kiezen, een robot te sturen of door een menu op een scherm te bladeren.
