/** The seeded PRNG lives in the model so the learning layer can use it too (ADR-0003). */
export { createPrng, type Prng } from '../model/prng';
