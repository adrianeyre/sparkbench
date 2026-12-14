<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC283** suma dos números de 4 bits. Pon uno en A0 a A3 y el otro en B0 a B3.

La suma sale por S0 a S3, en binario. Si la suma es mayor que 15, COUT pasa a alto. Eso es el acarreo, que vale 16.

CIN suma uno más. Une el COUT de un chip al CIN del siguiente para sumar números más grandes.

Funciona de 2 V a 6 V. Conecta CIN a − si no lo usas.
