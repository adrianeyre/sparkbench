<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **quarzo da orologio** è un minuscolo quarzo in un sottile tubetto di metallo. Vibra 32.768 volte al secondo. Quel numero è 2 moltiplicato per sé stesso 15 volte, quindi un contatore che lo dimezza 15 volte batte esattamente una volta al secondo.

Per questo lo usano gli orologi. È troppo lento per l'oscillatore al quarzo principale di un microcontrollore, che ha bisogno di 0,4 MHz o più.

Con una porta NOT, una resistenza di retroazione e due piccoli condensatori forma un **oscillatore Pierce**: l'uscita della porta diventa un'onda quadra alla frequenza del quarzo.
