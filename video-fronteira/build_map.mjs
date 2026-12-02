import fs from 'fs';
import {feature, mesh} from 'topojson-client';
import {geoMercator, geoPath, geoCentroid} from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const all = feature(topo, topo.objects.countries).features;
const names = {'Brazil':'brasil','Bolivia':'bolivia','Argentina':'argentina','Colombia':'colombia','Peru':'peru','Venezuela':'venezuela','Chile':'chile','Paraguay':'paraguai','Uruguay':'uruguai','Ecuador':'equador','Guyana':'guiana','Suriname':'suriname'};
const feats = all.filter(f => names[f.properties.name]);
const W=1080,H=1920;
// enquadra a América do Sul numa área central
const proj = geoMercator().fitExtent([[60,300],[1020,1650]], {type:'FeatureCollection',features:feats});
const path = geoPath(proj);
const out = {paises:{}, fronteiraBolivia:'', acre:null};
for (const f of feats) {
  const id = names[f.properties.name];
  let g = f;
  if (id==='brasil'||id==='equador'||id==='chile') { // remove ilhas distantes
    g = {...f, geometry:{type:'MultiPolygon', coordinates:(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).filter(p=>{const [x,y]=p[0][0]; return x>-82;})}};
  }
  const c = proj(geoCentroid(g)); const b = path.bounds(g);
  out.paises[id] = {d: path(g), cx: Math.round(c[0]), cy: Math.round(c[1]), bounds: b.map(p=>p.map(Math.round))};
}
const bra = all.find(f=>f.properties.name==='Brazil'), bol = all.find(f=>f.properties.name==='Bolivia');
out.fronteiraBolivia = path(mesh(topo, topo.objects.countries, (a,b)=> (a===bra.__x)||false));
const geomBra = topo.objects.countries.geometries.find(g=>g.properties.name==='Brazil');
const geomBol = topo.objects.countries.geometries.find(g=>g.properties.name==='Bolivia');
out.fronteiraBolivia = path(mesh(topo, topo.objects.countries, (a,b)=> (a===geomBra&&b===geomBol)||(a===geomBol&&b===geomBra)));
const geomPer = topo.objects.countries.geometries.find(g=>g.properties.name==='Peru');
const geomArg = topo.objects.countries.geometries.find(g=>g.properties.name==='Argentina');
const m = (A,B)=>path(mesh(topo, topo.objects.countries, (a,b)=> (a===A&&b===B)||(a===B&&b===A)));
out.fronteiraPeru = m(geomBra, geomPer); out.fronteiraArgentina = m(geomBra, geomArg);
const ac = proj([-70.5,-9.2]); out.acre = {x:Math.round(ac[0]), y:Math.round(ac[1])};
fs.writeFileSync('src/mapa.json', JSON.stringify(out));
console.log(Object.entries(out.paises).map(([k,v])=>k+' '+v.cx+','+v.cy).join('\n'), '\nacre', out.acre, '\nfronteira len', out.fronteiraBolivia.length);
