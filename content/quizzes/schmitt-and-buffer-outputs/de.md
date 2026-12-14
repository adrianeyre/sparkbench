## title

Schmitt-Gatter und Puffer

## summary

Sage den Ausgang von Schmitt-Gattern, Puffern und einem Pegelwandler voraus.

## question:not-ls04

Ein 74LS04-NICHT-Gatter an 5 V hat seinen Eingang auf low und treibt eine 1-kΩ-Last. Etwa welcher Strom fließt in der Last?

## explain:not-ls04

Low am Eingang ergibt high am Ausgang. Der 74LS-Ausgang wirkt wie 100 Ω in Reihe mit 5 V, also ist der Strom 5 V ÷ 1100 Ω, etwa 4,5 mA.

## question:schmitt-hct14

Ein 74HCT14-Schmitt-Inverter an 5 V hat seinen Eingang auf low. Welche Spannung liegt an seinem Ausgang, mit einer 10-kΩ-Last?

## explain:schmitt-hct14

Ein Schmitt-Inverter dreht seinen Eingang trotzdem um. Low am Eingang ergibt high am Ausgang: etwa 5 V.

## question:schmitt-ls14

Ein 74LS14-Schmitt-Inverter an 5 V hat seinen Eingang auf low und treibt eine 1-kΩ-Last. Etwa welcher Strom fließt in der Last?

## explain:schmitt-ls14

Low am Eingang ergibt high am Ausgang. Mit den 100 Ω des 74LS-Ausgangs ist der Strom etwa 5 V ÷ 1100 Ω, also 4,5 mA.

## question:schmitt-cd40106

Ein CD40106-Schmitt-Inverter an 5 V hat seinen Eingang auf low. Welche Spannung liegt an seinem Ausgang, mit einer 10-kΩ-Last?

## explain:schmitt-cd40106

Low am Eingang ergibt high am Ausgang: etwa 5 V.

## question:schmitt-nand-hc132

Ein 74HC132-Schmitt-NAND-Gatter an 5 V hat beide Eingänge auf low. Welche Spannung liegt an seinem Ausgang, mit einer 10-kΩ-Last?

## explain:schmitt-nand-hc132

NAND ist high, außer wenn beide Eingänge high sind. Beide sind low, also sind es am Ausgang 5 V.

## question:schmitt-nand-cd4093

Ein CD4093-Schmitt-NAND-Gatter an 5 V hat einen Eingang auf high und einen auf low. Welche Spannung liegt an seinem Ausgang, mit einer 10-kΩ-Last?

## explain:schmitt-nand-cd4093

Ein Eingang ist low, also ist der NAND-Ausgang high: etwa 5 V.

## question:buffer-cd4050

Ein CD4050-Puffer an 5 V hat seinen Eingang durch einen Schalter auf high gehalten. Welche Spannung liegt an seinem Ausgang, mit einer 10-kΩ-Last?

## explain:buffer-cd4050

Ein Puffer kopiert seinen Eingang, aber mit einem starken Ausgang. High am Eingang ergibt high am Ausgang: etwa 5 V.

## question:buffer-hc4050

Ein 74HC4050-Puffer an 5 V hat seinen Eingang durch einen Schalter auf high gehalten und treibt eine 1-kΩ-Last. Etwa welcher Strom fließt in der Last?

## explain:buffer-hc4050

High am Eingang ergibt high am Ausgang. Der Ausgang dieses Puffers wirkt wie etwa 200 Ω in Reihe mit 5 V, also führt die Last etwa 5 V ÷ 1200 Ω, das sind 4,2 mA.

## question:level-shifter-high-side

Ein Pegelwandler verbindet eine 3,3-V-Seite und eine 5-V-Seite. Wenn nichts gedrückt ist, welche Spannung liegt am Pin HV1 der 5-V-Seite?

## explain:level-shifter-high-side

Jeder Kanal hat auf beiden Seiten einen Pull-up. Wenn kein Signal ihn auf low zieht, liegt HV1 auf den 5 V der High-Seite.
