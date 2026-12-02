import fs from 'fs';
import br from '@svg-maps/brazil';
import bounds from 'svg-path-bounds';
import {feature} from 'topojson-client';
import {geoMercator, geoPath} from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const names = ['Brazil','Bolivia','Argentina','Colombia','Peru','Venezuela','Chile','Paraguay','Uruguay','Ecuador','Guyana','Suriname'];
const all = feature(topo, topo.objects.countries).features;
const feats = all.filter(f => names.includes(f.properties.name));
const proj = geoMercator().fitExtent([[60,300],[1020,1650]], {type:'FeatureCollection',features:feats});
const path = geoPath(proj);
// maior polígono do Brasil (continente)
const bra = all.find(f=>f.properties.name==='Brazil');
const polys = bra.geometry.coordinates.map(c=>({type:'Polygon',coordinates:c}));
polys.sort((a,b)=>path.area(b)-path.area(a));
const [[bx0,by0],[bx1,by1]] = path.bounds(polys[0]);
// caixa dos estados no SVG original
let sx0=1e9,sy0=1e9,sx1=-1e9,sy1=-1e9;
for (const l of br.locations) { const [a,b,c,d]=bounds(l.path); sx0=Math.min(sx0,a); sy0=Math.min(sy0,b); sx1=Math.max(sx1,c); sy1=Math.max(sy1,d); }
const kx=(bx1-bx0)/(sx1-sx0), ky=(by1-by0)/(sy1-sy0);
const transform = `translate(${bx0} ${by0}) scale(${kx} ${ky}) translate(${-sx0} ${-sy0})`;
// mundo inteiro (fundo), mesma projeção
const mundo = all.filter(f=>!names.includes(f.properties.name)).map(f=>path(f)).filter(Boolean);
fs.writeFileSync('src/estados.json', JSON.stringify({transform, estados: br.locations.map(l=>({id:l.id, d:l.path}))}));
fs.writeFileSync('src/mundo.json', JSON.stringify(mundo));
console.log({kx,ky, transform, mundo: mundo.length});
