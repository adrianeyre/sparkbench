<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Fyrdubbla komparatorn LM2901** innehåller fyra komparatorer. Var och en kollar vilken av sina två ingångar som har högre spänning och kopplar sin utgång därefter. Den är nära släkt med LM339.

Det är ett chip med 14 ben och en prick eller ett urtag som markerar ben 1, och det har samma benlayout som LM339. Utgångarna är öppen-kollektor, så de kan bara dra ner, och var och en behöver ett pull-up-motstånd.

Med fyra i ett chip är den bra för stapelmätare och fönsterdetektorer, som kollar om en spänning ligger mellan två gränser.
