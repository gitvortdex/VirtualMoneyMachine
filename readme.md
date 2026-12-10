# VMM-01 — Virtual Money Machine

An experimental prototype of an autonomous value loop and a study in decentralized, privacy-respecting systems.

## Status

Open-source research sandbox. The current deployment is a static front-end simulation. It creates, stores and transfers no real money, carries zero financial liability, and offers no financial advice. Nothing in this repository promises or guarantees returns of any kind.

## Philosophy

No machine is eternal in the absolute sense, yet every well-engineered system can be perpetual within a window of time: it feeds its own operational loop, covers its own maintenance, and yields a surplus to its operator. The project draws inspiration from the idea of the perpetual motion machine and from open-source "money printer" architectures.

The long-term direction is research into sovereign infrastructure: peer-to-peer rails, non-custodial workflows, pseudonymity, privacy-preserving tools, and frictionless on-ramp and off-ramp mechanisms, in the spirit of libertarian and cypherpunk principles.

## How the simulation works

Each cycle produces an output equal to the selected denomination, in Simulated Liquidity Units (SLU). A fixed share (20%, set in `CONFIG.reinvestRate`) returns to the loop as a maintenance reserve. The remainder is credited as surplus. State is saved in the browser's localStorage only.

## Project structure

```
public/
  index.html   Page structure and copy
  styles.css   Visual identity (black and phosphor green)
  script.js    Simulation logic, commented for learning
README.md      This file
```

## Run locally

No build step and no dependencies. Open `public/index.html` in a browser, or serve the folder:

```
npx serve public
```

## Deploy

Publish the `public/` directory on any static host (for example Netlify).

## Contributing

Curiosity, critique and pull requests are welcome. Keep code readable, commented, and free of unverifiable claims.

## License

Choose a license (for example MIT) and add a LICENSE file before publishing.
