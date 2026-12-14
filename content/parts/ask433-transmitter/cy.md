<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Y **trosglwyddydd 433 MHz** yw hanner anfon y cyswllt radio rhataf sydd ar gael. Tra bo'i Bin DATA yn HIGH mae'n anfon cludydd radio ar 433 MHz; tra bo DATA yn LOW mae'n dawel. Enw troi'r cludydd ymlaen ac i ffwrdd fel hyn yw bysellu newid osgled (ASK), neu fysellu ymlaen-i-ffwrdd.

Bwrdd gwyrdd bach sgwâr ydyw â thri Pin: DATA, VCC a GND. Mae VCC yn cymryd 3 i 12 V, ac mae mwy o foltiau'n anfon ymhellach. Ei dun metel crwn yw'r cyseinydd SAW sy'n pennu'r amledd. Mae gwifren 17 cm wedi'i sodro i'r pad ANT (chwarter y donfedd) yn gwneud yr amrediad yn llawer hirach.

Ar ei ben ei hun dim ond troi cludydd y mae, felly mae bwrdd yn defnyddio'r llyfrgell RadioHead (`RH_ASK`) i droi neges yn fyrst o bylsiau â phatrwm cychwyn a swm gwirio. Mae derbynnydd 433 MHz ar yr un amledd yn ei glywed. Mae'r un modiwlau hefyd ar gael ar gyfer 315 MHz; ni all pâr 315 MHz glywed pâr 433 MHz. Maen nhw'n addas ar gyfer clychau drws diwifr, switshis o bell a bannau synhwyrydd syml.
