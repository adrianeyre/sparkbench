# Simulated time is never skipped; the time scale drops and the UI says so

The worker runs the simulation in batches and posts state snapshots to the page at display rate. Time scale is the ratio of simulated time to real time. When the worker can't keep up, the effective time scale drops and the UI shows it (for example "running at 0.4×"). It never skips simulated time or drops solver steps to keep up with real time, because a simulator that quietly skips time would teach wrong behaviour.
