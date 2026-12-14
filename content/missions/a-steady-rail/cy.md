## title

Cledr gyson

## summary

Mae rheolydd yn troi foltedd uchel, sy'n amrywio, yn foltedd is a chyson. Adeiladwch gledr o gyflenwad 18 V.

## complete

Gostyngodd y rheolydd 18 V i foltedd is a chyson, ac fe oleuodd yr LED ohono. Mae 7805 yn rhoi 5 V, 7812 yn rhoi 12 V ac AMS1117 yn rhoi 3.3 V. Mae'r foltedd dros ben yn troi'n wres yn y rheolydd. Mae dau gynhwysydd yn llyfnhau'r sgwarnogod.

## step:add-regulator

Mae'r cyflenwad yn rhoi 18 V. Ychwanegwch **reolydd**, boed yn **7805**, **7812** neu **AMS1117**. Cysylltwch y pin **IN** â'r cledr + a'r pin **GND** â'r cledr −. Gadewch y pin **OUT** yn rhydd.

## step:add-lamp

Ar ôl y pin **OUT**, ychwanegwch **wrthydd** a **LED coch**. Gosodwch y gwrthydd i 1 kΩ. Rhowch goes fer yr LED ar y cledr −. Pwyswch **Rhedeg**. Mae'r LED yn goleuo ac mae'r allbwn ymhell islaw 18 V.

## step:add-capacitors

I lyfnhau'r cledr, ychwanegwch ddau **gynhwysydd electrolytig 63 V**. Byddai 18 V yn ormod i gynhwysydd bach 16 V. Rhowch un rhwng **IN** a **GND**, ac un rhwng **OUT** a **GND**. Mae'r coesau hir yn mynd at y foltedd uwch. Gosodwch yr un ar **IN** i 100 µF a'r un ar **OUT** i 1 µF. Pwyswch **Rhedeg**.

## hint:needs-regulator

Llusgwch **reolydd** o'r drôr **Rhannau** i'r bwrdd.

## hint:input-not-wired

Dylai pin **IN** y rheolydd fynd at y cledr +.

## hint:ground-not-wired

Dylai pin **GND** y rheolydd fynd at y cledr −.

## hint:short-circuit

Mae'r ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynnwch y Gwifren sy'n eu huno.

## hint:needs-led

Ychwanegwch **LED** ar ôl pin **OUT** y rheolydd.

## hint:output-voltage

Nid yw allbwn y rheolydd yn gywir. Gwiriwch fod y tri phin wedi'u cysylltu.

## hint:output-low

Prin fod unrhyw foltedd yn dod allan. Gwiriwch fod **IN** ar y cledr + a **GND** ar y cledr −.

## hint:output-high

Mae'r allbwn mor uchel â'r cyflenwad. Gwiriwch mai'r pin **OUT** sy'n bwydo'r LED.

## hint:led-current

Nid yw cerrynt yr LED yn gywir. A yw'r gwrthydd wedi'i osod i 1 kΩ?

## hint:led-dark

Mae'r LED yn dywyll. A yw'r ffordd gywir rownd ac wedi'i gysylltu â'r pin **OUT**?

## hint:needs-capacitors

Ychwanegwch ddau **gynhwysydd**, un bob ochr i'r rheolydd.

## hint:cap-not-wired

Mae coes fer pob cynhwysydd yn mynd at y cledr −.

## deeper:wasted-heat

Mae rheolydd llinol yn llosgi'r hyn nad yw'n ei ddefnyddio. Ar 18 V mae 7805 yn gostwng 13 V. Gyda 100 mA yn llifo, mae hynny'n 13 × 0.1 = 1.3 W o wres. Felly mae gostyngiad mawr yn gwastraffu ynni ac yn twymo.

## deeper:dropout

Mae angen i fewnbwn rheolydd fod ychydig yn uwch na'i allbwn er mwyn gweithio. Mae angen tua 7 V ar fewnbwn 7805. Mae rheolyddion gostyngiad isel fel LM2940, LP2950 ac AMS1117 yn ymdopi â llawer llai.
