<!-- Template. Words only: the Circuit is in board-to-board-serial.json. -->

## title

Board-to-board serial

## summary

One board counts and sends each number over its TX Pin to the other board's RX; the receiver lights its LED for odd numbers. Both share a ground.

## run

Press **Run**: the receiver's LED blinks every other second. Remove the ground wire between the boards, or swap TX for RX, and nothing arrives: **Why isn't it working?** explains.
