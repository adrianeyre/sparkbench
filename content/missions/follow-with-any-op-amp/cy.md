## title

Dilyn gydag unrhyw fwyhadur gweithredol

## summary

Mae llawer o fwyhaduron gweithredol sengl yn gwneud yr un gwaith. Defnyddia unrhyw un i gopïo foltedd bwlyn a goleuo LED.

## complete

Mae dy ddilynwr yn gweithio. Mae'r mwyhadur gweithredol yn copïo foltedd y bwlyn i'w allbwn, ac mae'r LED yn cymryd ei gerrynt o'r mwyhadur gweithredol, nid o'r bwlyn. Byddai 741, TL071, OP07 neu CA3140 i gyd yn gwneud y gwaith hwn.

## step:add-op-amp

Ychwanega **fwyhadur gweithredol** sengl. Mae'r **741** clasurol yn ddechrau da. Bydd **TL071**, **OP07** neu **CA3140** yn gwneud y tro hefyd. Mae ei fewnbwn + yn mynd wrth goes ganol y bwlyn. Yna ychwanega **Wifren** o'i allbwn i'w fewnbwn −. Dyna yw **adborth**. Gwasga **Rhedeg**. Mae'r allbwn yn copïo'r bwlyn: tua 4.5 V.

## step:add-led

Ychwanega **LED** o'r gwrthydd 330 Ω i'r wifren ddu. Mae ei goes hir yn wynebu'r gwrthydd. Dewisa'r bwlyn a gosod **Safle'r bwlyn** i 0.7. Gwasga **Rhedeg**. Mae'r allbwn yn dal i gopïo'r bwlyn, ac mae'r LED yn goleuo.

## hint:needs-op-amp

Llusga fwyhadur gweithredol sengl o'r drôr **Rhannau**. Mae 741 yn ddewis da.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:no-power

Rhaid i Bin cyflenwi + y mwyhadur gweithredol rannu colofn â'r wifren goch. Mae ei Bin cyflenwi − yn mynd i'r wifren ddu.

## hint:input-not-on-knob

Rhaid i fewnbwn + y mwyhadur gweithredol rannu colofn â choes ganol y bwlyn, y sychwr.

## hint:no-feedback

Cysyllta allbwn y mwyhadur gweithredol â'i fewnbwn − gyda Gwifren.

## hint:output-wrong

Dydy'r allbwn ddim yn copïo'r bwlyn. Gwiria'r Wifren adborth, a bod **Safle'r bwlyn** yn y canol.

## hint:led-not-on-output

Rhaid i'r gwrthydd a'r LED wneud cadwyn o allbwn y mwyhadur gweithredol i'r wifren ddu. Mae coes hir y LED yn wynebu'r gwrthydd.

## hint:output-sags

Dydy'r allbwn ddim tua 6.3 V. Gosod **Safle'r bwlyn** i 0.7, a gwiria nad yw'r LED wedi'i gysylltu'n syth â'r bwlyn.

## hint:led-current

Dydy'r LED ddim yn gwneud yr hyn y dylai eto.

## hint:led-dim

Mae'r LED yn bŵl. Tro'r bwlyn i fyny i 0.7 a gwasga **Rhedeg**.

## deeper:single-chips

Mae gan y sglodion hyn i gyd un mwyhadur gweithredol y tu mewn a'r un coesau. Maen nhw'n wahanol y tu mewn. Y 741 yw'r clasur hen. Mae gan y TL071 a'r CA3140 wrthiant mewnbwn uchel iawn, felly prin y maen nhw'n llwytho'r bwlyn o gwbl. Mae'r OP07 wedi'i wneud ar gyfer gwallau bach iawn, felly mae'n aros yn gywir. Ar gyfer un LED a bwlyn, mae unrhyw un ohonyn nhw'n gweithio.
