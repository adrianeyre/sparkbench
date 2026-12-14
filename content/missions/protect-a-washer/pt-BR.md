## title

Proteger uma máquina de lavar com um DR

## summary

Ligue um DR na frente de uma máquina de lavar, para que um vazamento para a terra a desligue.

## complete

Toda a corrente da máquina de lavar sai pela fase do DR e volta pelo neutro dele. Se algum vazasse para a terra, o DR perceberia e desarmaria. Nunca trabalhe com a rede elétrica de verdade: isto é uma simulação.

## step:wire-the-rcd-in

Adicione um **Dispositivo diferencial residual (DR)**. Ligue o L da alimentação ao **Lin** dele e o N da alimentação ao **Nin** dele.

## step:wire-the-washer

Ligue o **Lout** do DR ao L da máquina de lavar, e o **Nout** dele ao N da máquina de lavar. O E da máquina de lavar já está aterrado.

## step:run-the-washer

Pressione **Executar**. A máquina de lavar puxa cerca de 8,7 A pelo DR, e nada vaza.

## tip:wire-the-rcd-in

Tanto a fase quanto o neutro passam por um DR.

## tip:wire-the-washer

Os terminais de saída ficam do lado do DR voltado para a máquina de lavar.

## tip:run-the-washer

Pressione Executar e deixe funcionando.

## hint:rcd-live-in

Ligue o L da alimentação ao Lin do DR.

## hint:rcd-neutral-in

Ligue o N da alimentação ao Nin do DR.

## hint:washer-live

Ligue o Lout do DR ao L da máquina de lavar.

## hint:washer-neutral

Ligue o Nout do DR ao N da máquina de lavar.

## hint:washer-off

Nenhuma corrente passa pelo DR. O circuito está funcionando?

## deeper:thirty-milliamps

Um DR compara a corrente que sai pela fase com a que volta pelo neutro. Elas deveriam ser iguais. Se faltam 30 mA ou mais, a corrente está indo para onde não devia, talvez por uma pessoa. O DR corta a energia em uma fração de segundo.
