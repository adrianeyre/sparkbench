<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MPU9250** is een bewegingssensor met negen assen: een versnellingsmeter met drie assen (kantelen en schudden), een gyroscoop met drie assen (hoe snel hij draait) en een kompas met drie assen (een AK8963 in hetzelfde behuizinkje), allemaal in één chip.

Het GY-9250-printje heeft tien pinnen: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS en FSYNC. Dankzij de spanningsregelaar werkt hij op 3 V tot 5 V. Hij antwoordt op I2C-adres 0x68, of 0x69 met AD0 hoog. Het kompas antwoordt op 0x0C zodra het board de bypass van de chip aanzet, zoals de bibliotheken doen. NCS is omhooggetrokken voor I2C.

Hij past bij drones, balancerende robots en kompassen die ook gekanteld nog werken. Op een robot in de Arena voelt hij de echte kanteling, het draaien en de richting van de robot.
