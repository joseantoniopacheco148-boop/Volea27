// Retratos ilustrados (inventados, mismos rasgos que el jugador 3D)
function face(name){
 let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))>>>0;
 const s=SKIN[h%5],c=HAIR[(h>>>3)%5],st=(h>>>6)%5,eye=h&1?'#3a2410':'#2d5f8a';
 const hair=['M28 40Q30 12 50 13Q72 12 72 40Q64 24 50 26Q34 24 28 40Z','M24 66Q18 12 50 12Q82 12 76 66L70 40Q52 20 30 40Z','M25 42Q12 4 50 6Q88 4 75 42Q66 22 50 24Q34 22 25 42Z','M30 34Q38 4 58 8Q70 14 70 36Q60 22 46 25Z','M28 42Q26 16 50 15Q74 16 72 42Q66 28 50 29Q34 28 28 42ZM42 14a9 9 0 1 1 16 0Z'][st];
 return`<svg class="face" viewBox="0 0 100 100"><path d="M14 100Q18 76 40 72L60 72Q82 76 86 100Z" fill="#141c33"/><path d="M41 60h18v16q-9 8-18 0Z" fill="${s}"/><ellipse cx="29" cy="47" rx="4" ry="7" fill="${s}"/><ellipse cx="71" cy="47" rx="4" ry="7" fill="${s}"/><path d="M29 40Q29 18 50 18Q71 18 71 40Q71 62 50 71Q29 62 29 40Z" fill="${s}"/>${h&4?`<path d="M34 54Q50 74 66 54Q62 71 50 72Q38 71 34 54Z" fill="${c}" opacity=".8"/>`:''}<path d="M36 39h10M54 39h10" stroke="${c}" stroke-width="3"/><circle cx="41" cy="45" r="2.6" fill="${eye}"/><circle cx="59" cy="45" r="2.6" fill="${eye}"/><path d="M50 46l-3 10h6" fill="none" stroke="#0003" stroke-width="2"/><path d="M43 62q7 4 14 0" fill="none" stroke="#8a3f3a" stroke-width="2.6"/><path d="${hair}" fill="${c}"/></svg>`;
}
