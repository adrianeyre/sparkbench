## title

Gwrthdroi modur gêr

## summary

Mae sglodyn pont-H, fel yr SN754410 neu'r L293D, yn gadael i fodur droi'r ddwy ffordd. Mae dau switsh yn dewis ymlaen neu yn ôl.

## complete

Mae'r sglodyn yn cyfnewid dau gysylltiad y modur i ti. Mae un switsh yn anfon cerrynt drwy'r modur un ffordd, a'r llall yn ei anfon y ffordd arall. Sglodyn pont-H fel yr SN754410 neu'r L293D yw sut mae'r rhan fwyaf o geir tegan a robotiaid yn gyrru am yn ôl.

## step:add-driver

Ychwanega **sglodyn gyrrwr pont-H**. Mae **SN754410** yn gychwyn da; mae **L293D** yr un fath y tu mewn. Rho ef ar draws y bwlch canol. Mae ei binnau 1, 8 a 16 wrth y wifren goch a'i bin 4 wrth y wifren ddu. Mae pinnau 2 a 7 yn mynd at y ddau switsh.

## step:add-motor

Ychwanega **fodur gêr** rhwng pinnau 3 a 6 y sglodyn. Gwasga **Rhedeg**, dewisa'r switsh chwith a thicia **Switsh ymlaen**: mae'r modur yn troi ymlaen.

## step:go-backwards

Diffodda'r switsh chwith. Dewisa'r switsh dde a thicia **Switsh ymlaen**. Mae'r cerrynt drwy'r modur yn llifo'r ffordd arall, felly mae'n troi am yn ôl.

## tip:go-backwards

Diffodda'r switsh chwith, yna dewisa'r switsh dde a thicia **Switsh ymlaen**.

## hint:needs-driver

Llusga **SN754410** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:enable-not-high

Mae'n rhaid i bin 1 (y pin galluogi) rannu colofn â'r wifren goch.

## hint:power-not-high

Mae'n rhaid i bin 16 rannu colofn â'r wifren goch.

## hint:ground-not-low

Mae'n rhaid i bin 4 rannu colofn â'r wifren ddu.

## hint:input-not-on-button

Mae'n rhaid i bin 2 rannu colofn â'r switsh chwith.

## hint:needs-motor

Llusga **fodur gêr** o'r drôr **Rhannau**.

## hint:motor-not-on-out1

Mae'n rhaid i goes + y modur rannu colofn â phin 3 y sglodyn.

## hint:motor-not-on-out2

Mae'n rhaid i goes − y modur rannu colofn â phin 6 y sglodyn.

## hint:forward-current

Dydy'r modur ddim yn cael y cerrynt cywir eto.

## hint:motor-still

Dydy'r modur ddim yn troi. Dewisa'r switsh chwith a thicia **Switsh ymlaen**.

## hint:backward-volts

Dydy'r modur ddim yn troi am yn ôl eto.

## hint:wrong-way

Mae'r modur yn dal i droi ymlaen. Diffodda'r un chwith a throi'r un dde ymlaen.

## deeper:the-h

Mae gan y sglodyn bedwar switsh o amgylch y modur, wedi'u lluniadu fel y llythyren H. Caea'r un chwith uchaf a'r dde isaf ac mae cerrynt yn mynd un ffordd drwy'r modur. Caea'r pâr arall ac mae'n mynd y ffordd arall.

## deeper:two-chips

Mae gan yr L293D a'r SN754410 yr un pinnau. Mae'r SN754410 yn trin ychydig mwy o gerrynt ac yn colli ychydig llai o foltedd. Felly gelli di gyfnewid y naill am y llall.
