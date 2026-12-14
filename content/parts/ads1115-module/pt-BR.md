<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ADS1115** é um conversor analógico-digital com resultados de 16 bits. Ele mede qualquer uma das suas quatro entradas, de **A0** a **A3**, em relação ao terra, ou uma entrada em relação a outra, e envia o resultado para uma placa por I2C.

Um ajuste de ganho escolhe o fundo de escala, de ±6,144 V até ±0,256 V, para que tensões pequenas possam ser medidas com precisão. Uma entrada nunca pode ficar acima da alimentação nem abaixo do terra, seja qual for o ganho. Ele converte de 8 a 860 vezes por segundo: quanto mais devagar, menos ruído.

**ADDR** define o endereço: aberto ou em GND dá 0x48, em VDD dá 0x49, em SDA dá 0x4A e em SCL dá 0x4B. **ALRT** pode avisar quando uma leitura está pronta ou passa de um limite. O módulo tem seus próprios pull-ups em SDA e SCL. Funciona de 2 V a 5,5 V.

É usado para leituras precisas de sensores, baterias e pontes, e para dar entradas analógicas a placas que não têm nenhuma.
