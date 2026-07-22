import { matchDrama } from "./src/index.js";
import { MATCHES } from "./src/matches.js";

for (const m of MATCHES) {
  const r = matchDrama(m);
  const d = r.score.toFixed(1).padStart(4);
  const s = r.show.score.toFixed(1).padStart(4);
  console.log(`${m.short.padEnd(24)}  drama ${d}  show ${s}`);
  console.log(`   drama: [${r.tags.join(", ")}]`);
  console.log(`   show : [${r.show.tags.join(", ")}]`);
}
