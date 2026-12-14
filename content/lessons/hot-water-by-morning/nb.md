## title

Varmt vann til morgenen

## summary

En tidsbryter slår på varmtvannsberederen om natta, så vannet er varmt når du våkner.

## overview

Mange hus varmer vannet sitt i en tank med et **dykkelement**: et stort varmeelement som sitter i vannet.

Strøm kan være billigere om natta. Så en **tidsbryter** slår på berederen sent på natta og av igjen før morgenen. Tanken holder vannet varmt til du trenger det.

En tidsbryter er en klokke med kontakter. Den slutter dem ved **påslagstiden** sin og åpner dem ved **avslagstiden** sin, hver dag.

## components

- **Strømnett**: 230 V vekselspenning.
- **Tidsbryter**: på etter 5 sekunder, av etter 25 sekunder.
- **Varmeelement**: 3000 W, som et dykkelement. Det varmer vannet til 80 °C.

## circuit

Trykk på **Kjør**. Simuleringens klokke starter ved midnatt. Her står hvert sekund for mye lengre tid i en ekte natt.

De første 5 sekundene forblir vannet kaldt. Så slutter tidsbryteren, og vannet blir varmt. Ved 25 sekunder åpner den, og vannet kjøles sakte ned.

Velg tidsbryteren og endre tidene **På kl.** og **Av kl.**.

## maths

Berederen står på i:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

En bereder på 3000 W bruker 3 kW. I energi er det 3 kWh for hver time den står på:

$$ E = P × t $$

## deeper:off-peak

Nattpriser gjør strøm billigere om natta, når etterspørselen er lav. Tidsbryteren settes ofte til noen timer før soloppgang. En godt isolert tank taper bare noen få grader i døgnet, så vann som er varmet klokka 4, er fortsatt varmt om kvelden. Mange tanker har også en termostat, som slår av elementet når vannet er rundt 60 °C.
