<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **optisk fingeravtrycksläsare** fotograferar ett finger genom ett glasprisma och gör om linjerna till en mall som den kan jämföra. Den sparar upp till 127 mallar i sitt eget minne och pratar med ett kort via seriell länk i 57600 baud, i de paket som biblioteket Adafruit Fingerprint skickar.

Dess trådar är V+ (3,6–6 V), TX, RX, GND, WAKEUP och 3.3VT. Korsa seriella linjerna: kortets TX till läsarens RX, och läsarens TX till kortets RX. WAKEUP går hög medan ett finger ligger på glaset. I den här simulatorn börjar minnet med två registrerade fingrar: A som #1 och B som #2.

Välj **Finger på glaset** under en Körning: inget finger, A, B, eller C, en främling tills ett Program registrerar den genom att läsa den två gånger och spara modellen.
