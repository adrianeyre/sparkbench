<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **16-Segment-Anzeige** zeigt ein Zeichen mit sechzehn balkenförmigen LEDs und einem Punkt. Neben dem Umriss einer 7-Segment-Ziffer (bei der der obere, untere und mittlere Balken in zwei geteilt sind) hat sie sechs innere Striche: drei, die von der Mitte nach oben gehen, und drei, die nach unten gehen.

Damit kann sie Buchstaben genauso wie Zahlen zeichnen, wie die Buchstaben auf einem altmodischen Schild.

Bei dieser Version mit gemeinsamer Kathode sind alle LED-Kathoden mit dem Pin COM verbunden. Verbinde COM mit 0 V und lege jeden Segment-Pin über seinen eigenen Widerstand auf high. Mehrere davon kann man multiplexen, ein Zeichen nach dem anderen, wie bei einer 4-stelligen Anzeige.

Sie wird verwendet, um Buchstaben und kurze Wörter anzuzeigen.
