## title

Um gerador para a casa

## summary

Numa falta de energia longa, um gerador pode alimentar a casa. Uma chave reversora mantém isso seguro.

## overview

Um **gerador** tem um motor que gira uma bobina num ímã, e assim gera energia de rede.

Nunca se deve simplesmente ligar um gerador na fiação da casa. Se a rede voltasse, os dois brigariam. Pior: o gerador poderia energizar os cabos da rede na rua, onde pode haver pessoas trabalhando.

Por isso a casa tem uma **chave reversora**. Numa posição, ela liga a casa à rede. Na outra, ao gerador. Nunca aos dois.

## components

- **Rede elétrica**: desligada. Há uma falta de energia.
- **Gerador**: funcionando.
- **Chave reversora**: na posição **Rede**.
- **Lâmpada**: a luz da casa.

## circuit

Toque em **Executar**. A rede está desligada, então a casa está no escuro.

Selecione a chave reversora e coloque a **Posição** em **Gerador**. A lâmpada acende pelo gerador.

Quando a rede voltar, coloque a chave de novo em **Rede**. A posição do meio, **Desligado**, não liga a casa a nenhum dos dois.

## maths

A lâmpada usa {{ lamp.wattage : W }}. Um gerador precisa fornecer pelo menos a potência total de tudo o que funciona ao mesmo tempo na casa:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Um gerador pequeno de 2 kW dá conta das luzes e de uma geladeira, mas não de um chuveiro elétrico.

## deeper:break-before-make

Uma chave reversora "abre antes de fechar": ela abre um lado antes de fechar o outro, então a rede e o gerador nunca ficam ligados, nem por um instante. Ela comuta a fase e o neutro. Uma chave de transferência automática faz o mesmo sozinha: liga o gerador quando a rede cai e volta quando a rede retorna.
