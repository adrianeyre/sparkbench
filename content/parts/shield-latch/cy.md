<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cofrestr syflyd â chlicied yw'r **74HC595**: sglodyn 16 pin sy'n troi tri phin yn wyth allbwn. Rydych chi'n anfon beit ato un did ar y tro. Mae pob ymyl sy'n codi ar y pin cloc (SRCLK) yn syflyd y pin data (SER) i mewn, ac mae ymyl sy'n codi ar y pin clicied (RCLK) yn copïo'r wyth did i'r allbynnau QA i QH ar unwaith.

Rhaid i alluogi allbwn (OE) fod yn isel i'r allbynnau yrru. Mae QH' yn pasio didau ymlaen i ail 595, felly gallwch eu cadwyno.

Ar y darian modur mae'n dal yr wyth did cyfeiriad ar gyfer y pedwar modur, wedi'u gosod gan y llyfrgell `AFMotor` ar binnau 8, 4 a 12.
