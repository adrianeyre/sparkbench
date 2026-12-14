<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **driver doppio per motori TB6612FNG** fa girare due piccoli motori in corrente continua avanti o indietro. Per ogni motore, IN1 e IN2 impostano il verso e PWM imposta la velocità; STBY deve essere alto perché funzioni.

Dà fino a 1,2 A per ogni motore da fino a 15 V, e funziona con logica a 3,3 V o 5 V. Perde molta meno tensione di un L298N, quindi i motori ricevono quasi tutta l'alimentazione.

Si usa spesso nei piccoli robot.
