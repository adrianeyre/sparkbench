## title

Servo su una scheda driver

## summary

Un PCA9685 genera gli impulsi per fino a 16 servo con soli due fili I2C. Aggiungine uno, poi un servo continuo.

## complete

La scheda parla con il PCA9685 solo su due fili. Il PCA9685 poi genera da solo gli impulsi del servo. Un servo normale va all’angolo che dice il suo impulso. Un servo continuo usa lo stesso impulso come velocità: 1,5 ms lo ferma, più lungo gira in un verso, più corto gira nell’altro.

## step:add-driver

Aggiungi un **driver PCA9685**. I suoi pin SDA e SCL vanno ai pin A4 e A5 della scheda. Il suo VCC va al 5V della scheda e il suo GND vicino al filo nero. Il suo pin V+ va vicino al filo rosso: i servo prendono la loro alimentazione da V+. Il suo pin PWM0 va al piedino del segnale del servo.

## step:add-wheel

Aggiungi un **servo continuo**. Il suo piedino del segnale va al pin **PWM1** del driver. Il suo piedino rosso va vicino al filo rosso e il suo piedino scuro vicino al filo nero. Premi **Avvia**: il servo oscilla, e la ruota gira, poi si ferma.

## hint:needs-driver

Trascina un **driver PCA9685** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:sda-not-on-pin

L’SDA del driver deve stare nella stessa colonna del pin A4 della scheda.

## hint:scl-not-on-pin

L’SCL del driver deve stare nella stessa colonna del pin A5 della scheda.

## hint:vplus-not-to-plus

Il V+ del driver deve stare nella stessa colonna del filo rosso.

## hint:pwm0-not-on-servo

Il PWM0 del driver deve stare nella stessa colonna del piedino del segnale del servo.

## hint:needs-wheel

Trascina un **servo continuo** dal cassetto **Parti**.

## hint:signal-not-on-pwm1

Il piedino del segnale della ruota deve stare nella stessa colonna del PWM1 del driver.

## hint:wheel-not-to-plus

Il piedino di alimentazione della ruota deve stare nella stessa colonna del filo rosso.

## hint:wheel-current

Il servo continuo non assorbe ancora la corrente giusta.

## hint:wheel-still

La ruota non gira. Controlla i suoi tre piedini: segnale a PWM1, alimentazione al rosso, massa al nero.

## deeper:two-wires

L’I2C è un modo in cui i chip parlano su due fili, SDA per i dati e SCL per il clock. Il PCA9685 ascolta a un indirizzo, qui 0x40. La scheda gli dice che larghezza di impulso generare su ciascuno dei suoi 16 canali. Questo libera i pin della scheda stessa.

## deeper:continuous-servo

Dentro un servo continuo il feedback verso la sua posizione è stato tagliato. Non può trovare un angolo. Quindi l’impulso fissa la velocità: 1,5 ms è fermo, 2 ms è piena velocità in un verso e 1 ms è piena velocità nell’altro.
