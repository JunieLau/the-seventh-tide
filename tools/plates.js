/* Numbered chapter plates drawn in a shared 480-unit frame. */
function plate(index) {
  const count = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const rad = d => d*Math.PI/180;
  const fix = n => n.toFixed(2);
  const dot = (x, y, r, c = '#b5f3df') => `<circle cx="${x}" cy="${y}" r="${r}" stroke="none" fill="${c}"/>`;
  const ring = (r, opacity = .4, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${opacity}"/>`;
  const path = (d, opacity = 1) => `<path d="${d}" opacity="${opacity}"/>`;
  const group = (transform, children) => `<g transform="${transform}">${children}</g>`;
  const spokes = (n, r, length) => count(n, i => group('rotate(' + 360*i/n + ')', path('M0 -' + r + ' v-' + (i%6 ? length : 2*length), i%6 ? .37 : .8)));
  const globe = (x, y, r) => group('translate('+x+' '+y+')', ring(r, .94) +
    count(25, i => `<ellipse rx="${fix(r*Math.cos(rad(3.53*i)))}" ry="${r}" opacity=".52"/>`));
  const sea = (x, y, n) => group('translate('+x+' '+y+')', count(n, i => {
    const shift = (i/n)**1.35;
    const v = shift*129;
    const t = (1-shift*.45)*196;
    return path(`M${-t} ${v} q${t*.46} ${20*Math.sin(i*.12)-24} ${t} -2 T${t} ${v}`, .72 - shift*.64);
  }));
  const ticket = (angle, x, y) => group(`translate(${x} ${y}) rotate(${angle})`,
    '<rect x="-84" y="-130" width="168" height="260" rx="7" fill="#09242c"/>' +
    '<path d="M-84 67 H84" stroke-dasharray="3 6"/>' +
    ring(60,.43,0,-32) + ring(53,.83,0,-32) +
    group('translate(0 -32)', spokes(70,42,4)+
      count(17, i => group('rotate(' + 180*i/17 + ')','<ellipse rx="17" ry="35" opacity=".72"/>'))) +
    count(39, i => path('M' + (i*3.2-61) + ' 84 v' + (20+8*Math.cos(i*13)), (i%3) ? .67 : .94)));
  const scenes = [
    () => globe(0,-40,119) + ring(148,.3,0,-40) + ring(152,.14,0,-40) +
      count(29, i => {
        const x = i*11-154, y = 82*Math.cos(i*9.78)**2;
        return `<rect x="${x-5}" y="${y-48}" width="10" height="${99-y}" fill="#0b2e33"/>`;
      }) + sea(0,48,28),
    () => ticket(-24,-42,7) + ticket(19,49,-7),
    () => spokes(168,175,5) + count(7, i => group('rotate('+360*i/7+')',
      count(14, j => `<ellipse cx="${j*.9}" cy="-75" rx="${62-j*2}" ry="${90-j}" transform="rotate(${j*.9})" opacity="${.65-j*.03}"/>`) +
      dot(0,-165,4,'#ffe0a8'))) + dot(0,0,6),
    () => '<path fill="#10434a" stroke="none" d="M-28 -160 H28 L122 87 H-122Z"/>' +
      count(36, i => path('M'+(i*1.6-28)+' -160 L'+(i*6.98-122)+' 87',.22)) +
      '<ellipse cy="-160" rx="30" ry="7" fill="#b7eee4"/>' +
      count(16,i => `<ellipse cy="87" rx="${20+i*10}" ry="${(i+1)*3.2}" opacity="${.92-i*.045}"/>`) +
      '<path fill="#092127" d="M-8 86 L-6 47 Q0 42 6 47 L8 86 Z"/><circle cy="40" r="5.5" fill="#092127"/>',
    () => globe(-88,-72,72)+globe(89,-72,72)+count(30, i => {
      const d = i-14.5;
      return path(`M${d} 158 Q${d*2} 52 -88 ${d*.6} M${d} 158 Q${d*2} 52 89 ${d*.6}`,.56);
    }) + dot(0,157,7,'#ffe0a8'),
    () => group('rotate(-16)', count(3, i => group('translate(0 '+(108*(i-1))+')',
      '<rect x="-117" y="-50" width="234" height="100" rx="2"/>' +
      count(6,j => dot(-106,j*15-38,2)+dot(106,j*15-38,2)) +
      group('translate(0 -6) scale(.44)', globe(-84+i*80,0,65) + sea(0,43,10))))),
    () => count(22, i => `<ellipse rx="${185-i*2}" ry="${110-i*1.5}" transform="rotate(${(i-11)*1.31})" opacity=".33"/>`) +
      ring(84,.85)+spokes(102,49,13)+ring(47,.8)+dot(0,0,8,'#ffe0a8'),
    () => spokes(144,174,5)+count(3, i => group('rotate('+i*120+')',
      count(25, j => path('M0 -'+(165-j*2.3)+' a'+(165-j*2.3)+' '+(165-j*2.3)+' 0 0 1 '+(147-j*2.05)+' '+(240-j*3.36), .77 - j*.019)) +
      dot(0,-165,5,'#ffe0a8'))) + ring(90,.44)+ring(85,.72)+globe(0,0,48)
  ];
  return `<svg class="plate" viewBox="-240 -240 480 480" fill="none" stroke="#83dfd6" stroke-width="1" aria-hidden="true">
    <defs><radialGradient id="halo${index}"><stop stop-color="#17505a"/><stop offset="1" stop-color="#05161d" stop-opacity="0"/></radialGradient></defs>
    <circle r="236" fill="url(#halo${index})" stroke="none"/>
    ${ring(212,.16)}<circle r="219" stroke-dasharray="1 7" opacity=".55"/>
    ${count(4,i => group('rotate('+90*i+')',path('M0 -209 v-21 M-5 -219 h10',.85)))}
    ${scenes[index%scenes.length]()}</svg>`;
}
