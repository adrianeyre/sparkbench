<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **DS1307** è un orologio in tempo reale: un chip che conta secondi, minuti, ore, giorni, mesi e anni, e dice a una scheda data e ora via I2C all'indirizzo 0x68. L'orologio di una scheda riparte da zero ogni volta che viene acceso. Questo invece continua.

Sta su una piccola scheda blu con un supporto per una pila a bottone CR2032. Finché la scheda è alimentata, l'orologio va con VCC. Quando l'alimentazione manca, prosegue con la pila, così l'ora è ancora giusta quando riaccendi. Togli la pila (disattiva **Pila a bottone inserita**) e l'ora si perde a ogni interruzione: l'orologio riparte, fermo, dal 1° gennaio 2000, finché un Programma non lo imposta.

Nel simulatore l'orologio parte dalla data e dall'ora reali quando inizia l'esecuzione e conta alla velocità dell'esecuzione. Il suo pin SQW può dare un'onda quadra, 1 Hz per i due punti lampeggianti di un quadrante. Gli servono circa 5 V: sotto 1,25 volte la sua pila da 3 V (circa 3,75 V) passa alla pila e smette di rispondere, quindi un'alimentazione a 3,3 V non basta.

Va bene per orologi, timer e registratori di dati che devono ricordare l'ora da scollegati.
