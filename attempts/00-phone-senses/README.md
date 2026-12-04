# Rung 0: phone senses

## The break

## My prediction

Recording 1 (2026-11-28): phone flat on a table, screen up, still for 60 s, phyphox "Acceleration with g".

- x: near 0, flat line.
- y: near 0, flat line.
- z: not predicted yet.
- Units: not stated.

Recording 2 (2026-11-28): phone flat on a table, still for 60 s, phyphox "Gyroscope (rotation rate)".

- x, y, z rotation rate: all three near 0.
- Total angle turned after 60 s (adding up the readings): stays 0.

Tilt game, accelerometer only (2026-11-28):

- Shaking the phone without tilting: the ball moves.
- Turning the phone flat on the table like a steering wheel: the ball does nothing.

## What happened

Recording 1: `data/Acceleration with g 2026-11-28 22-39-37.xlsx` (also as `data/still_01.csv`). 202 s at about 421 readings per second. The phone was handled several times, so only 50 to 150 s is used as the still stretch.

During 50 to 150 s (mean, with spread as standard deviation):

- x: −1.03 m/s², spread about 0.02. Flat, but not 0.
- y: −0.75 m/s², spread about 0.03. Flat, but not 0.

Tilt game, accelerometer only (`tilt_game.py`, 2026-11-29): about 73 readings per second from the phone over Wi-Fi, about 8 ms each.

- Tilting moves the ball as expected on both axes.
- Turning the phone over around its long side moves the ball only left and right, since y stays near 0.
- Shaking without tilting: the ball moves. Prediction was right.
- Spinning flat on the table: nothing happens. Prediction was right.

Spin arrow, gyroscope only (2026-11-29): the arrow follows the gyroscope's z turning speed, added up into an angle. Phone left untouched for 5 minutes.

- Prediction: B, the arrow moves a little, around 1°.
- z: about 9.93 to 9.99 m/s², spread about 0.03. It stepped down by about 0.06 at about 120 s.

Recording 2: `data/gyro_still_01/Raw Data.csv`. 60.2 s at about 421 readings per second, started and stopped from the PC browser, phone untouched.

- Rotation rate, all three axes: tiny but never exactly 0. Largest single reading about 0.012 rad/s (0.7°/s).
- Average rate: x 0.0003°/s, y −0.0168°/s, z −0.0036°/s.
- Adding up the readings into angle turned (trapezoid sum): after 60 s, x 0.02°, y −1.01°, z −0.22°. The y angle kept growing: −0.14° at 10 s, −0.31° at 40 s, −1.01° at 60 s.

## Why

## What I would try next
