<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cofrestr symud yw'r **74HC165** sy'n darllen wyth mewnbwn trwy dri Phin bwrdd. Mae tynnu SH/LD̄ yn isel yn copïo'r lefelau ar A i H i mewn i'r sglodyn ar yr un foment. Gyda SH/LD̄ yn uchel eto, mae pob ymyl codi ar CLK yn symud pob did un lle tuag at QH, felly mae'r bwrdd yn eu darllen un ar ôl y llall ar un Pin.

Sglodyn 16 pin ydyw wedi'i bweru o 2 i 6 V. Rhaid i CLK INH fod yn isel er mwyn i'r cloc weithio; mae Q̄H yn rhoi'r un did wedi'i wrthdroi. Mae SER yn llenwi'r gofrestr o'r pen arall: gweirio ef i QH ail 74HC165 ac mae'r bwrdd yn darllen un ar bymtheg o fewnbynnau ar unwaith.

Mae angen lefel bendant ar bob mewnbwn, felly mae botymau'n mynd â gwrthydd tynnu i fyny neu dynnu i lawr. Mae'n addas ar gyfer paneli botymau, gosodiadau switsh DIP a bysellfyrddau. Yn C mae `shiftIn` yn darllen beit; yn MicroPython rydych yn ei glocio gyda `machine.Pin`.
