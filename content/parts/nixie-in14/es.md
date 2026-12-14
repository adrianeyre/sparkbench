<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **tubo nixie** es un tubo de cristal lleno de gas neón. Dentro, diez cátodos finos de metal, cada uno doblado con la forma de un dígito del 0 al 9, están apilados uno detrás de otro, con un ánodo de malla fina a su alrededor. Este además tiene dos diminutos puntos decimales.

Pon unos **170 V** en el ánodo a través de una resistencia (de 10 a 15 kΩ) y lleva un cátodo a 0 V: el gas alrededor de ese cátodo brilla en naranja, con la forma de su dígito. El brillo necesita unos 140 V, y la resistencia fija una corriente de unos 2,5 mA. Sin la resistencia, la corriente se dispara y quema el cátodo.

Una placa no puede conmutar 170 V con sus propios pines. Los relojes reales usan un chip controlador o transistores de alta tensión para llevar cada cátodo a bajo.

**Seguridad:** 170 V pueden dar una descarga dolorosa y peligrosa. En la vida real, nunca toques el ánodo ni las patas del tubo mientras tiene alimentación.

Se usa en relojes retro de brillo cálido.
