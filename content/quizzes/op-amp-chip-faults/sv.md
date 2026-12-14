## title

Fel på op-förstärkarchip

## summary

Varje op-förstärkare borde tända en lysdiod. Hitta det enda felet i varje krets.

## question:tl072-unpowered

Lysdioden förblir mörk. Vilken kabel sitter på fel ställe?

## hint:tl072-unpowered

Chippets stift 8 är dess matning. Följ dess kabel.

## explain:tl072-unpowered

Kabeln till stift 8 sitter en kolumn bredvid, så TL072 har ingen ström och dess utgång stannar på 0 V.

## question:ne5532-led-backwards

NE5532:s utgång är hög, men lysdioden förblir mörk. Vad är fel?

## hint:ne5532-led-backwards

Kontrollera åt vilket håll lysdioden vetter.

## explain:ne5532-led-backwards

Lysdioden sitter åt fel håll, så den blockerar strömmen från utgången.

## question:mcp6002-ground

Lysdioden förblir mörk. Vilken kabel går till fel skena?

## hint:mcp6002-ground

Chippets stift 4 måste gå till −.

## explain:mcp6002-ground

Kabeln från stift 4 går till +-skenan. Båda matningsstiften ligger på +, så MCP6002 har ingen ström.

## question:lm2904-reference

LM2904 tänder aldrig lysdioden. Vilken del har fel inställning?

## hint:lm2904-reference

−-ingången måste hållas under +-ingången, som ligger på ungefär 4,1 V.

## explain:lm2904-reference

Ratten är uppvriden helt, så −-ingången ligger nära 4,75 V. Det är över +-ingången på 4,1 V, så utgången förblir låg.

## question:tl071-follower-loose

TL071-följarens lysdiod förblir mörk. Vilken del sitter på fel ställe?

## hint:tl071-follower-loose

Kontrollera att vart och ett av benen på lysdiodens motstånd delar rad med något.

## explain:tl071-follower-loose

Ett ben på lysdiodens motstånd sitter i en rad för sig, så utgången kan inte nå lysdioden.
