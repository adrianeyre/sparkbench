<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX6675** leser et **K-type termoelement**: to ulike metaller sveiset sammen i spissen, som lager en bitteliten spenning, omtrent 41 µV per grad. Brikken forsterker den, korrigerer for temperaturen på sine egne terminaler og gjør den om til et tall fra **0 til 1023,75 °C** i kvartgrader.

Den bare sender, over SPI: kortet trekker **CS** lav og klokker 16 bit ut av **SO** med **SCK**. Bit 2 settes når termoelementet er åpent, koblet fra eller ødelagt, og biblioteket leser da NaN. En ny måling er klar hvert 0,22 s.

Termoelementer måler der andre sensorer smelter: ovner, keramikkovner, røykeovner, loddebolter og dyser på 3D-printere.
