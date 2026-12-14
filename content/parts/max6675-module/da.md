<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX6675** læser et **K-type termoelement**: to forskellige metaller svejset sammen i spidsen, som danner en lille spænding, omkring 41 µV pr. grad. Chippen forstærker den, korrigerer for temperaturen på sine egne terminaler og omsætter den til et tal fra **0 til 1023,75 °C** i kvart grader.

Den sender kun, over SPI: Kortet trækker **CS** lav og clocker 16 bit ud af **SO** med **SCK**. Bit 2 er sat, når termoelementet er åbent, taget ud eller ødelagt, og biblioteket læser så NaN. En ny måling er klar hver 0,22 s.

Termoelementer måler, hvor andre sensorer smelter: ovne, keramikovne, røgovne, loddekolber og 3D-printerdyser.
