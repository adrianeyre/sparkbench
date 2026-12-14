<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Y bwrdd arddull Pico gyda Wi-Fi wedi'i ychwanegu yw **bwrdd arddull Pico W**. Mae ganddo'r un sglodyn RP2040, yr un 40 pin yn yr un drefn a'r un rhesymeg 3.3 V, a sglodyn Wi-Fi o dan gan metel bach, â'i erial wedi'i argraffu ar ben y bwrdd.

Mae ei LED ei hun wedi'i gysylltu â'r sglodyn Wi-Fi, nid yr RP2040. Yn MicroPython rydych chi'n ei oleuo â `Pin("LED")`; nid yw `Pin(25)` yn gwneud dim y gallwch ei weld. Cadwch signalau 5 V draw oddi wrth ei binnau.

Defnyddiwch ef ar gyfer prosiectau MicroPython neu C sy'n siarad dros Wi-Fi: postio darlleniadau synhwyrydd i weinydd a'u darllen yn ôl ar fwrdd arall. Yn Sparkbench mae'r rhwydwaith yn un ffug y tu mewn i'ch porwr.
