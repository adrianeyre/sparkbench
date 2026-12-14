<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Pro Micro-stil** är ett litet 5 V-kort byggt kring ATmega32U4. Till skillnad från de flesta kort har dess chip inbyggd USB, så det behöver inget USB-till-seriell-chip.

Det betyder att det kan låtsas vara ett **USB-tangentbord eller en USB-mus**. Med biblioteken Keyboard och Mouse kan ett Program skriva text och trycka på tangenter på datorn, eller flytta och klicka med pekaren. Titta på vad det skriver i låtsasdatorn.

Dess Serial-port är själva USB:n; stiften TXO och RXI är en andra port, Serial1. Dess två lysdioder visar USB-trafik; RX-lysdioden på stift 17 lyser när stiftet är LÅG.
