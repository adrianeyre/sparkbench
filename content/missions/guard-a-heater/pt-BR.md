## title

Proteger um aquecedor com um disjuntor

## summary

Coloque um disjuntor no fio fase de um aquecedor, com uma corrente nominal que sirva.

## complete

O disjuntor carrega todos os 8,7 A do aquecedor. A corrente nominal dele é maior, então ele fica ligado. Se a corrente um dia passasse muito acima dela, ele desarmaria. Nunca trabalhe com a rede elétrica de verdade: isto é uma simulação.

## step:wire-the-mcb

Adicione um **disjuntor**. Ligue o L da fonte ao terminal **in** dele, e o terminal **out** ao L do aquecedor.

## step:pick-a-rating

Selecione o disjuntor e confira se a corrente nominal é de pelo menos 10 A. O aquecedor puxa cerca de 8,7 A. Pressione **Executar**.

## tip:wire-the-mcb

O disjuntor vai no fio fase, antes do aquecedor.

## tip:pick-a-rating

Mude o ajuste da corrente nominal do disjuntor, se precisar, e então pressione Executar.

## hint:mcb-in

Ligue o L da fonte ao terminal in do disjuntor.

## hint:mcb-out

Ligue o terminal out do disjuntor ao L do aquecedor.

## hint:rating-low

A corrente nominal é pequena demais para o aquecedor. Ajuste o disjuntor para 10 A ou mais.

## hint:heater-cold

O aquecedor não está puxando a corrente dele. O circuito está em execução?

## deeper:mcb-curve

Um disjuntor não desarma no instante em que passa da corrente nominal. Um pouco acima, ele leva muitos segundos para esquentar e desarmar. Um curto-circuito grande o faz desarmar na hora. Assim um aquecedor liga sem alarde, mas ainda assim um fio não esquenta demais.
