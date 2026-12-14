<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sekwencer krokowy** gra wzór ośmiu nut, jedna po drugiej. Za każdym razem, gdy jego pin CLK (zegar) przechodzi w stan wysoki, przechodzi do następnej nuty. Po ósmej nucie zaczyna od nowa.

Ma trzy piny: VCC i GND na zasilanie oraz CLK. Szybkość wzoru zależy od tego, jak szybko pulsujesz CLK. Timer 555 pracujący jako generator impulsów to dobry sposób na taktowanie go i granie równej pętli.

Sekwencery krokowe używa się w muzyce elektronicznej do grania powtarzających się pętli, linii basowych i arpeggio, czyli dźwięków akordu granych jeden po drugim.
