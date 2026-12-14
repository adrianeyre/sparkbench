<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **modiwl MCP2515** yn rhoi bwrdd ar **fws CAN**, y rhwydwaith y mae ceir a pheiriannau'n ei ddefnyddio. Mae'r rheolydd MCP2515 yn siarad â'r bwrdd dros **SPI** (SCK, SI, SO, CS ac INT), ac mae trawsdderbynnydd TJA1050 yn gyrru pâr y bws, **CANH** a **CANL**, ar y terfynell sgriw.

Mae gan bob neges ddynodydd, a phan fydd dau nod yn siarad ar yr un pryd mae'r dynodydd isaf yn ennill heb ddifetha'r naill neges na'r llall. Mae pob nod arall yn cydnabod neges dda, felly nid yw nod sydd ar ei ben ei hun ar y bws yn cael ateb.

Mae gan y modiwl **grisial 8 MHz** (mae gan rai 16 MHz). Rhaid i'r Rhaglen ddweud yr un grisial (`MCP_8MHZ`), neu mae'r gyfradd didau'n dod allan yn anghywir a does dim nod arall yn ei deall. Mae pob nod ar fws angen yr un gyfradd didau. Rhowch **derfynydd 120 Ω** ar draws CANH a CANL ym mhob pen i'r bws: mae'r **siwmper J1** yn gosod un, sef y Gosodiad **Terfynydd 120 Ω wedi'i osod** yma. Cysylltwch CANH â CANH a CANL â CANL.

Mae angen **5 V** ar gyfer ei drawsdderbynnydd. Mae'n addas ar gyfer canfod namau ceir, robotiaid a pheiriannau y mae eu rheolyddion yn rhannu un pâr o wifrau.
