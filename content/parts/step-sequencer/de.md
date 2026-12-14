<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Schrittsequenzer** spielt ein Muster aus acht Noten, eine nach der anderen. Jedes Mal, wenn sein Pin CLK (Takt) auf high geht, rückt er zur nächsten Note vor. Nach der achten Note beginnt er von vorn.

Er hat drei Pins: VCC und GND für die Versorgung und CLK. Die Geschwindigkeit des Musters hängt davon ab, wie schnell du CLK pulst. Ein 555-Timer als Impulsgeber ist ein guter Weg, ihn zu takten und eine gleichmäßige Schleife zu spielen.

Schrittsequenzer werden in elektronischer Musik verwendet, um sich wiederholende Loops, Basslinien und Arpeggios zu spielen, also die Töne eines Akkords nacheinander.
