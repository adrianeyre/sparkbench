## title

Cyfrif troeon modur

## summary

Mae TB6612FNG yn rhedeg modur gêr N20 bach. Mae ei amgodiwr yn anfon pyliau, felly gall y bwrdd gyfrif troeon a dweud y cyflymder.

## complete

Mae'r N20 yn troi ac mae'r bwrdd yn cyfrif pyliau ei amgodiwr. Mae tri phwls yn gwneud un tro o'r modur, a 300 yn gwneud un tro o'r siafft, oherwydd y blwch gêr 100 i 1. Mae'r bwrdd yn troi'r cyfrif yn rpm. Cyfrif troeon yw sut mae robot yn gwybod pa mor bell mae wedi gyrru.

## step:add-driver

Ychwanega **yrrwr TB6612FNG**. Mae ei Binnau AIN1, AIN2, PWMA a STBY yn mynd i binnau 7, 8, 5 a 9 y bwrdd. Mae ei Bin VM yn mynd wrth y wifren goch, ei VCC i 5V y bwrdd, a'i Binnau GND wrth y wifren ddu.

## step:add-motor

Ychwanega **fodur gêr N20 gydag amgodiwr**. Mae ei ddau Bin modur yn mynd i AO1 ac AO2 y gyrrwr. Mae ei Bin amgodiwr C1 yn mynd i pin 2 y bwrdd. Mae ei GND yn mynd wrth y wifren ddu a phŵer yr amgodiwr o 5V y bwrdd. Gwasga **Rhedeg**: mae'r modur yn troi ac mae'r Monitor Serial yn dangos ei rpm.

## hint:needs-driver

Llusga **yrrwr TB6612FNG** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:ain1-not-on-pin

Rhaid i AIN1 y gyrrwr rannu colofn â pin 7 y bwrdd.

## hint:pwma-not-on-pin

Rhaid i PWMA y gyrrwr rannu colofn â pin 5 y bwrdd.

## hint:stby-not-on-pin

Rhaid i STBY y gyrrwr rannu colofn â pin 9 y bwrdd.

## hint:vm-not-to-plus

Rhaid i VM y gyrrwr rannu colofn â'r wifren goch.

## hint:gnd-not-to-minus

Rhaid i GND y gyrrwr rannu colofn â'r wifren ddu.

## hint:needs-motor

Llusga **fodur gêr N20 gydag amgodiwr** o'r drôr **Rhannau**.

## hint:motor-not-on-ao1

Rhaid i M1 y modur rannu colofn ag AO1 y gyrrwr.

## hint:encoder-not-on-pin

Rhaid i C1 yr amgodiwr rannu colofn â pin 2 y bwrdd.

## hint:motor-current

Dydy'r modur ddim yn cael y cerrynt iawn eto.

## hint:motor-still

Dydy'r modur ddim yn troi. Gwiria fod STBY wedi'i gysylltu: mae'r gyrrwr yn cysgu nes bod STBY yn mynd yn uchel.

## deeper:standby-pin

Mae gan y TB6612FNG Bin wrth gefn. Pan gaiff ei ddal yn isel, mae'n diffodd y ddau fodur i arbed pŵer. Mae'r Rhaglen yn codi STBY i ddeffro'r gyrrwr, felly mae gwifren STBY ar goll yn atal y modur.

## deeper:why-an-encoder

Mae modur heb amgodiwr yn rhedeg, ond does neb yn gwybod pa mor bell y trodd. Mae'r amgodiwr yn gwneud pwls ar gyfer pob rhan o dro. Cyfrif y pyliau ac rwyt ti'n gwybod y troeon. Mae dwy sianel amgodiwr hefyd yn dweud wrthyt ti i ba gyfeiriad y trodd.
