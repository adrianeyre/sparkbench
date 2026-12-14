<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TP4056 modülü**, tek bir Li-ion hücreyi 5 V'tan şarj eder. 5 V'u IN+ ve IN−'ye, hücreyi de B+ ve B−'ye bağlayın.

Önce program direncinin belirlediği sabit bir akımla şarj eder. Hücre 4,2 V'a ulaştığında 4,2 V'ta tutar ve akım yavaşça düşer. Akım küçülünce durur. Kırmızı ışık şarj oluyor, mavi ışık dolu demektir.

OUT+ ve OUT− hücreye bağlıdır, böylece bir proje ondan çalışabilir. Hücre çok azalırsa modül onu korumak için OUT−'yi keser. Bir Çalıştır sırasında hücre şarj olur, bu yüzden gerilimi yükselir.
