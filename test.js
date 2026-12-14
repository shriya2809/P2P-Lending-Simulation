// test.js — run with:  node test.js p2p-simulation.html
const fs = require('fs');

// 1. Read the HTML file and cut out just the engine (the code before "THE PAGE")
const html = fs.readFileSync(process.argv[2], 'utf8');
const engine = html.match(/<script>([\s\S]*?)<\/script>/)[1]
                   .split('THE PAGE - everything below')[0];

// 2. A fixed random number generator: same seed, same sequence every time
let X = 1;
const fakeCrypto = { getRandomValues(a){
  for (let i = 0; i < a.length; i++){ X ^= X << 13; X >>>= 0; X ^= X >>> 17; X ^= X << 5; X >>>= 0; a[i] = X; }
  return a; } };

// 3. Load the engine, giving it the fixed random numbers instead of the browser's
const mod = { exports: {} };
new Function('module', 'crypto', engine)(mod, fakeCrypto);
const E = mod.exports;

// 4. Run one setting over seeds 1 to 30 and average the results
function test(changes){
  let interest = 0, losses = 0;
  for (let seed = 1; seed <= 30; seed++){
    X = seed * 2654435761 >>> 0;                       // start the sequence at this seed
    const C = E.structured(Object.assign({}, E.DEFAULTS, changes));
    const s = E.newSession(C);
    E.advance(s, 104);                                 // run 104 weeks
    const last = s.runs[0].weekly[103];
    interest += last.cumEarned;
    losses   += last.woPUnpaid;
  }
  console.log(JSON.stringify(changes), 'interest ÷ losses =', (interest/losses).toFixed(2));
}

// 5. Compare settings, all on the same 30 seeds
test({});                     // defaults
test({ ltaAbove: 6000 });     // long-term assets line at ₹6,000
test({ ltaCrOn: 'no' });      // rule switched off