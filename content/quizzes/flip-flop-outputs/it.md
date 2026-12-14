## title

Flip-flop impostati e azzerati

## summary

I piedini PRE e CLR di un flip-flop forzano la sua uscita senza alcun clock. Prevedi il risultato.

## question:d-hct74-preset

Su un 74HCT74, l’ingresso PRE (piedino 4) è tenuto basso. Questo forza Q (piedino 5) alto. Che tensione c’è su Q, con un carico da 10 kΩ?

## explain:d-hct74-preset

PRE è un ingresso attivo basso: portarlo basso imposta Q alto, qualunque cosa facciano clock e D. Q sta a circa 5 V.

## question:d-ls74-clear

Su un 74LS74, l’ingresso CLR (piedino 1) è tenuto basso. Questo forza Q basso, quindi Q̄ (piedino 6) va alto. Che corrente scorre in un carico da 1 kΩ su Q̄?

## explain:d-ls74-clear

CLR è attivo basso: portarlo basso azzera Q, quindi Q̄ è alto. L’uscita del 74LS si comporta come 100 Ω in serie con 5 V: 5 V ÷ 1100 Ω sono circa 4,5 mA.

## question:jk-hct112-clear

Su un 74HCT112, l’ingresso CLR (piedino 15) è tenuto basso. Questo forza Q basso, quindi Q̄ (piedino 6) va alto. Che tensione c’è su Q̄, con un carico da 10 kΩ?

## explain:jk-hct112-clear

CLR è attivo basso. Azzera Q, quindi Q̄ è alto: circa 5 V.

## question:jk-ls112-preset

Su un 74LS112, l’ingresso PRE (piedino 4) è tenuto basso. Questo forza Q (piedino 5) alto. Che corrente scorre in un carico da 1 kΩ su Q?

## explain:jk-ls112-preset

PRE è attivo basso: imposta Q alto. L’uscita del 74LS si comporta come 100 Ω in serie con 5 V, quindi la corrente è circa 5 V ÷ 1100 Ω, 4,5 mA.
