## title

Golau tywyllwch ar fwyhadur gweithredol deuol

## summary

Gall unrhyw fwyhadur gweithredol deuol weithio fel cymharydd. Defnyddia un i oleuo LED pan fydd synhwyrydd golau'n gweld tywyllwch.

## complete

Mae dy olau tywyllwch yn gweithio. Nid oes adborth gan y mwyhadur gweithredol, felly dim ond gofyn pa fewnbwn sy'n uwch y mae. Pan fydd ochr y synhwyrydd golau'n codi uwchlaw ochr y bwlyn, mae'r allbwn yn neidio'n uchel ac mae'r LED yn goleuo. Byddai LM358, TL072, NE5532, MCP6002 neu LM2904 i gyd yn gwneud y gwaith hwn.

## step:add-op-amp

Mae'r bwrdd hwn yn rhedeg ar 5 V. Ychwanega **fwyhadur gweithredol deuol**. Mae **LM358** yn ddechrau da. Bydd **TL072**, **NE5532**, **MCP6002** neu **LM2904** yn gwneud y tro hefyd. Cyfrif y pinnau o'r rhic: mae pin 8 yn mynd i'r wifren goch a phin 4 i'r wifren ddu. Mae pin 3 (+) yn mynd wrth y synhwyrydd golau. Mae pin 2 (−) yn mynd wrth goes ganol y bwlyn. Gwasga **Rhedeg**.

## step:add-led

Ychwanega **LED** o'r gwrthydd 330 Ω i'r wifren ddu. Mae ei goes hir yn wynebu'r gwrthydd. Gwasga **Rhedeg**. Mae'r ystafell yn llachar, felly mae'r LED i ffwrdd. Dewisa'r synhwyrydd golau a llithro'r **Lefel golau** i lawr i 1 lux.

## hint:needs-op-amp

Llusga fwyhadur gweithredol deuol o'r drôr **Rhannau**. Mae LM358 yn ddewis da.

## hint:short-circuit

Mae'r ochrau + a − wedi'u huno'n uniongyrchol. Tynna'r wifren sy'n eu huno.

## hint:no-power

Mae'n rhaid i bin 8 rannu colofn â'r wifren goch. Mae'n rhaid i bin 4 rannu colofn â'r wifren ddu.

## hint:plus-not-on-sensor

Mae'n rhaid i bin 3 (mewnbwn + y mwyhadur gweithredol cyntaf) rannu colofn â'r synhwyrydd golau.

## hint:minus-not-on-knob

Mae'n rhaid i bin 2 (mewnbwn − y mwyhadur gweithredol cyntaf) rannu colofn â choes ganol y bwlyn.

## hint:led-not-on-output

Mae'n rhaid i'r gwrthydd a'r LED wneud cadwyn o bin 1, yr allbwn, i'r wifren ddu. Mae coes hir y LED yn wynebu'r gwrthydd.

## hint:led-current

Nid yw'r LED yn gwneud yr hyn y dylai eto.

## hint:still-bright

Mae'r LED yn dywyll. Gwna hi'n dywyll: dewisa'r synhwyrydd golau a gostwng y **Lefel golau** tra mae'r Cylched yn rhedeg.

## deeper:low-supply

Mae gan bob mwyhadur gweithredol deuol yma yr un wyth coes, felly maen nhw'n cyfnewid yn rhydd. Gwiria'r cyflenwad, serch hynny. Rhan 5.5 V yw'r MCP6002. Byddai 9 V yn ei niweidio. Dyna pam mae'r bwrdd hwn yn rhedeg ar 5 V, y mae pob un ohonyn nhw'n ei dderbyn. Gall yr MCP6002 hefyd siglo ei allbwn bron yr holl ffordd i bob rheilen. Mae LM358 neu LM2904 yn stopio tua 1.5 V islaw'r cyflenwad.
