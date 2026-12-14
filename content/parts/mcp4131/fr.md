<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MCP4131** est un potentiomètre numérique. Il a une piste résistive de P0A à P0B et un curseur, P0W, qui glisse dessus, exactement comme un bouton rotatif. Une carte déplace le curseur en SPI au lieu d'une main. Il y a 129 positions : 0 met le curseur sur P0B et 128 sur P0A, et il démarre au milieu. La piste entière fait 5 kΩ, 10 kΩ, 50 kΩ ou 100 kΩ, selon le réglage Résistance du composant.

C'est une puce à 8 broches. CS, SCK et SDI/SDO sont ses broches SPI, et VSS et VDD l'alimentent de 1,8 V à 5,5 V. Pour régler le curseur, mets CS à LOW et envoie deux octets : 0x00, puis la position. Un seul octet 0x04 le fait monter d'un pas, et 0x08 descendre d'un pas. Les bouts de la piste doivent rester entre VSS et VDD.

Utilise-le quand c'est un programme qui doit tourner le bouton : un réglage de volume, le contraste d'un écran ou le gain d'un amplificateur.
