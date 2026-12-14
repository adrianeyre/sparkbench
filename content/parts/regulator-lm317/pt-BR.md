<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **LM317** é um regulador que você pode ajustar. Ele mantém 1,25 V entre as pernas OUT e ADJ. Dois resistores definem a tensão que você obtém.

Ponha R1, de cerca de 240 Ω, de OUT até ADJ. Ponha R2 de ADJ até o terra. Então OUT fica em 1,25 V vezes (1 + R2 / R1). Com R2 de 720 Ω, você tem 5 V.

A entrada precisa ficar cerca de 2 V acima da saída. Se não ficar, a saída cai. O chip também limita sua corrente a cerca de 2 A. Se esquentar demais, ele se reduz sozinho até esfriar.

As pernas dele são ADJ, OUT e IN, que não é a ordem de um 7805. Você o usará para uma fonte de bancada que dá para aumentar e diminuir.
