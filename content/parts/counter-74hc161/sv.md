<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC161** är en 4-bitars binärräknare. Q0 till Q3 ger räknevärdet, från 0 till 15.

Den räknar när CP går från låg till hög, men bara medan CEP och CET båda är höga. Alla fyra bitarna ändras i samma ögonblick.

En låg på MR̄ sätter den till 0 direkt. En låg på PĒ laddar in talet på D0 till D3 vid nästa klockpuls. TC går hög vid 15, redo att klocka nästa chip.

Den går på 2 V till 6 V. Koppla ingångar som du inte använder till + eller −.
