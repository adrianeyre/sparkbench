<!-- Template. Words only: the Circuit is in tf-luna-lidar-stop.json. -->

## title

TF-Luna lidar stop light

## summary

A board reads a TF-Luna lidar over I2C with the TFLI2C library: CONFIG is grounded to pick I2C, and the board pulls SDA and SCL up to 3.3 V because the lidar has no pull-ups. Closer than 30 cm the LED lights.

## run

Press **Run** and open the **Serial monitor**. Select the lidar and lower its **Obstacle distance** below 30 cm.
