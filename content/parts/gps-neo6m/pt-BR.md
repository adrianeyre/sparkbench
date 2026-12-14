<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo GPS NEO-6M** descobre onde está a partir dos sinais de satélites acima. Uma vez por segundo, envia o que sabe como linhas de texto chamadas sentenças NMEA, por serial a 9600 baud: a hora, a data, a latitude e a longitude, e quantos satélites ele vê. Cada sentença começa com `$` e termina com um checksum, por exemplo `$GPRMC,093000.00,A,5130.04200,N,…`.

Fica numa pequena placa com uma antena de patch quadrada cor de areia, que deve ficar voltada para o céu. Ligue o TX dele ao RX da placa (e o RX dele ao TX da placa, se quiser enviar configurações) e junte os terras. Uma biblioteca como TinyGPS++ em C ou micropyGPS em Python lê as sentenças para você.

No simulador, você escolhe onde ele está com os Estímulos **Latitude** e **Longitude**, e quantos satélites ele vê. Enquanto **Posição por satélite** não estiver ligado (e ele não vir pelo menos três), envia a hora mas não a localização, como um GPS de verdade faz em ambientes fechados.

Serve para rastreadores, mapas, velocímetros e relógios que se acertam sozinhos pelos satélites.
