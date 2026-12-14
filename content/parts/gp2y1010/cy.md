<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd llwch optegol rhad mewn blwch du â thwll drwyddo yw'r **GP2Y1010**. Y tu mewn, mae LED isgoch yn disgleirio ar draws y twll ac mae synhwyrydd golau ar ongl yn dal y golau y mae llwch yn ei wasgaru tuag ato: po fwyaf o lwch, uchaf yw foltedd Vo.

Rhaid fflachio'r LED: gyrrwch LED yn isel, arhoswch 0.28 ms, darllenwch Vo ag analogRead, yna gadewch i LED fynd yn uchel eto, tua bob 10 ms. Mae Vo tua 0.9 V mewn aer glân ac mae'n codi tua 0.5 V am bob 0.1 mg/m³ o lwch. Mae angen gwrthydd 150 Ω a chynhwysydd 220 µF ar gyflenwad ei LED (V-LED), sydd gan y byrddau addasydd arferol.

Mae'n addas ar gyfer larymau llwch a rheolyddion purwyr aer.
