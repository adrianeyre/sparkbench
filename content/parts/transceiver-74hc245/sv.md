<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC245** skickar åtta signaler mellan två sidor, A och B. Den kallas för en busstransceiver.

När DIR är hög kopierar B0 till B7 värdena på A0 till A7. När DIR är låg kopierar A värdena på B. Varje utgång är stark, så den kan förstärka svaga signaler.

När OĒ är hög släpper den taget om båda sidorna. Då kan andra chip använda samma ledningar. Det är så många chip delar på en databuss.

Den går på 2 V till 6 V och har 20 Ben.
