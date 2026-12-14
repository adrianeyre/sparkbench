## title

Luce durante un blackout

## summary

Un'unità batteria di riserva si carica dalla rete. Quando la rete manca, la sua batteria tiene accese le luci.

## overview

In un **blackout** la rete manca. Lampade, frigo e router si fermano tutti.

Un'**unità batteria di riserva** risolve il problema. Finché c'è la rete, carica una grossa batteria. La batteria alimenta un **inverter**, che produce corrente di rete per le lampade.

Quando la rete manca, per le lampade non cambia niente. Andavano con la batteria fin dall'inizio. La batteria smette solo di caricarsi.

## components

- **Rete elettrica**: 230 V in corrente alternata.
- **Unità batteria di riserva**: una batteria da 24 V con caricatore. La sua spia verde è accesa durante la carica.
- **Inverter**: trasforma la continua della batteria in corrente di rete.
- **Lampada**: 60 W.

## circuit

Premi **Avvia**. La lampada è accesa, e anche la spia verde di carica.

Seleziona la rete elettrica e togli la spunta a **Interruttore acceso**, come in un blackout. La spia di carica si spegne, ma la lampada resta accesa.

## maths

La lampada usa {{ lamp.wattage : W }}. L'inverter rende il 90 % e usa 10 W per sé, quindi la batteria dà:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Una batteria da 24 V e 100 Ah contiene 2,4 kWh, quindi potrebbe far andare questa lampada per molte ore.

## deeper:ups

L'UPS (gruppo di continuità) di un computer funziona così. Un UPS «online» alimenta sempre il carico dal suo inverter, quindi non c'è nessuna interruzione quando manca la rete. Un UPS «standby», più economico, alimenta il carico dalla rete e passa al suo inverter in pochi millisecondi quando la rete manca.
