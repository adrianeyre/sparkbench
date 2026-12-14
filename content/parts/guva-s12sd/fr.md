<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **GUVA-S12SD** est un capteur de lumière ultraviolette. Sa photodiode est en nitrure de gallium, qui ne réagit qu'aux UV-A et UV-B (environ de 240 à 370 nm), donc les lampes ordinaires et la lumière visible du soleil ne le trompent pas. Un ampli op sur la carte transforme son minuscule courant en tension.

La carte a trois broches : GND, VCC et OUT. Elle fonctionne de 2,5 V à 5 V. OUT donne environ **0,1 V pour chaque point de l'indice UV**, donc une mesure de 0,5 V veut dire indice UV 5. Une carte la lit avec `analogRead` ; il n'y a pas de bibliothèque à apprendre.

Il convient aux mesureurs d'indice UV, aux rappels de crème solaire et aux stations météo.
