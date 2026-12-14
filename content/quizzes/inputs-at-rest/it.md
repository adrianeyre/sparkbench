## title

Cosa legge ogni ingresso a riposo?

## summary

I tastierini e i moduli di ingresso tirano un filo da una parte quando vengono premuti. Di’ cosa legge ciascuno a riposo.

## question:keypad-1x4-rest

Un tastierino 1×4 ha il filo COM su −. Il tasto 1 ha un pull-up da 10 kΩ verso un’alimentazione a 5 V. Nessun tasto è premuto. Qual è la tensione su K1?

## explain:keypad-1x4-rest

Senza nessun tasto premuto, niente collega K1 a −. Il pull-up lo tiene a 5 V. Un tasto premuto lo porterebbe a 0 V.

## question:keypad-4x4-rest

Un tastierino 4×4 ha la riga 1 portata a 5 V da un resistore da 10 kΩ. La colonna 1 è su −. Nessun tasto è premuto. Qual è la tensione su R1?

## explain:keypad-4x4-rest

Ogni tasto è un interruttore tra una riga e una colonna. Senza nessun tasto premuto, la riga 1 non è collegata alla colonna 1. Il pull-up tiene R1 a 5 V.

## question:keypad-3x4-rest

Un tastierino 3×4 ha la riga 2 portata a 5 V da un resistore da 10 kΩ. La colonna 3 è su −. Nessun tasto è premuto. Qual è la tensione su R2?

## explain:keypad-3x4-rest

Un tasto collega la sua riga alla sua colonna solo mentre è premuto. A riposo, il pull-up tiene R2 a 5 V. Premere il tasto 6 lo porterebbe a 0 V.

## question:nav-rest

Un interruttore a 5 vie ha COM su −. Il suo piedino UP ha un pull-up da 10 kΩ verso 5 V. Nessuno lo spinge. Qual è la tensione su UP?

## explain:nav-rest

Spingere UP collega il suo piedino a COM, che è a 0 V. Nessuno spinge, quindi il pull-up tiene il piedino a 5 V.

## question:joystick-centre

Un modulo joystick è su un’alimentazione a 5 V, con la leva al centro. Qual è la tensione su VRx?

## explain:joystick-centre

Ogni asse è un potenziometro con la leva sul suo cursore. Al centro il cursore è a metà corsa, quindi VRx è la metà di 5 V: 2,5 V.

## question:ad-keypad-rest

Un tastierino AD è su un’alimentazione a 5 V. Nessun pulsante è premuto. Qual è la tensione su OUT?

## explain:ad-keypad-rest

OUT è portato all’alimentazione tramite 2 kΩ. Senza nessun pulsante premuto, niente lo tira giù, quindi OUT sta a 5 V. Ogni pulsante lo porterebbe a una tensione più bassa tutta sua.

## question:encoder-rest

Un encoder rotativo è su un’alimentazione a 5 V. La sua manopola è ferma. Qual è la tensione sul suo piedino CLK?

## explain:encoder-rest

L’encoder ha un pull-up da 10 kΩ su CLK. Finché la manopola è ferma, niente tira giù CLK, quindi legge 5 V.
