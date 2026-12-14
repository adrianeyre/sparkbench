<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **IRF520-module** is een MOSFET op een klein printje. Hij schakelt een motor, lamp of ledstrip.

Verbind SIG met een pin van een board en GND met GND. Verbind je voeding met VIN en GND, en de belasting met V+ en V−.

De IRF520 heeft ongeveer 5 V op SIG nodig om helemaal aan te gaan. Vanaf een 3,3 V-board gaat hij nauwelijks aan: er loopt maar een paar milliampère en de motor beweegt bijna niet. Gebruik voor een 3,3 V-board liever een logic-level-MOSFET.

Zijn led laat zien wanneer SIG aan is.
