const NS = 'http://www.w3.org/2000/svg';
const MSUN = 1.98840987e30;
const G = 6.67430e-11;
const C = 299792458;
const power = n => '10' + String(n).replace(/[-0-9]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻');
const positive = n => Number.isFinite(n) && n > 0;
const lg = Math.log10;
export const schwarzschildKm = m => positive(m) ? 2*G*m*MSUN/C**2/1000 : NaN;
export const meanDensitySI = (m,r) => positive(m) && positive(r) ? 3*m*MSUN/(4*Math.PI*(1000*r)**3) : NaN;
export const logEddington = m => positive(m) ? lg(1.26e38*m) : NaN;
const views = {
  hr: {name:'Temperature–luminosity',xt:'Effective or stated colour temperature (K) · hotter ←',yt:'Bolometric luminosity (L☉)',xa:[lg(200),lg(2e6)],ya:[-10,12],xs:[300,1000,3000,10000,100000,1000000],ys:[-10,-6,-2,2,6,10],reverse:true,foot:'Coordinates are schematic unless explicitly marked model or measurement.'},
  structure: {name:'Mass–radius–density',xt:'Mass (M☉)',yt:'Radius (km)',xa:[-3,3],ya:[-1,9],xs:[.001,.01,.1,1,10,100,1000],ys:[-1,1,3,5,7,9],logY:true,foot:'A horizon is not a material surface. No black-hole density is assigned.'},
  accretion: {name:'Accretion and emission',xt:'Accretor mass (M☉)',yt:'Luminosity (erg s⁻¹)',xa:[-2,3],ya:[28,43],xs:[.01,.1,1,10,100,1000],ys:[28,31,34,37,40,43],foot:'Eddington guide: spherical, electron-scattering flow in fully ionised H.'}
};
const palette = {'Novae':'#55cafa','Supernovae':'#ffae79','Variables':'#70dbab','Mergers':'#dab0ff','Compact objects':'#ff93ab','Substellar':'#f0d779','Accretion':'#82aaff','Binaries':'#d6ed8f','Model tracks':'#d3e3ff','Reference objects':'#ffffff'};
export const isHorizon = r => r.component === 'horizon';
export function validCoordinate(p,view,r) {
  if (!Array.isArray(p) || !positive(p[0]) || !Number.isFinite(p[1]) || (view==='structure' && p[1]<=0)) return false;
  return !(view==='hr' && (isHorizon(r) || /^(accretion|disc|disk|jet|composite|corona|donor\+disk)(?:$|[\s/_-])/i.test(r.component ?? '')));
}
const tick = n => n>=10000 ? power(Math.round(lg(n))) : String(n);

export function renderChart(svg,{view='hr',records=[],selected='',progress=1,reference=true,eddington=null}={}) {
  if(!views[view]) view='hr';
  const v=views[view], mobile=(svg.getBoundingClientRect().width || 800)<530;
  const w=mobile?430:860,h=mobile?470:485,l=mobile?57:75,r=w-(mobile?18:27),t=59,b=h-111;
  svg.replaceChildren();
  svg.setAttribute('viewBox',[0,0,w,h].join(' '));
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',v.name+' logarithmic diagram');
  function el(n,a={},msg,parent=svg){
    const e=svg.ownerDocument.createElementNS(NS,n);
    for (const [k,u] of Object.entries(a)) if(u!==undefined) e.setAttribute(k,String(u));
    if(msg!==undefined)e.textContent=msg;
    parent.append(e);return e;
  }
  const X=n=>l+(r-l)*(v.reverse?(v.xa[1]-lg(n))/(v.xa[1]-v.xa[0]):(lg(n)-v.xa[0])/(v.xa[1]-v.xa[0]));
  const Y=n=>b-(b-t)*((v.logY?lg(n):n)-v.ya[0])/(v.ya[1]-v.ya[0]);
  const label=(x,y,msg,opt={})=>el('text',{x,y,fill:'#c4d3e9','font-family':'system-ui,sans-serif','font-size':mobile?14:13,...opt},msg);
  const line=(x1,y1,x2,y2,opt={})=>el('line',{x1,y1,x2,y2,stroke:'#293c5a',...opt});
  function path(coords,opt,parent){
    let move=true,d='';
    for(const p of coords){
      if(!p){move=true;continue;}
      d+=(move?'M':'L')+X(p[0]).toFixed(2)+' '+Y(p[1]).toFixed(2)+' ';move=false;
    }
    if(d)el('path',{d,fill:'none','stroke-linejoin':'round','stroke-linecap':'round',...opt},undefined,parent);
  }
  el('title',{},v.name);el('desc',{},v.yt+' versus '+v.xt+'. '+v.foot);
  el('rect',{width:w,height:h,rx:10,fill:'#090f1c'});
  label(l,27,v.name,{'font-size':mobile?21:22,'font-weight':700,fill:'#eef6ff'});
  label(l,47,v.yt,{'font-size':12,fill:'#abc1dd'});
  for(const p of v.ys){const y=Y(v.logY?10**p:p);line(l,y,r,y);label(l-8,y+4,power(p),{'text-anchor':'end'});}
  const xs=mobile&&view==='hr'?[300,1000,10000,100000,1000000]:v.xs;
  for(const x of xs){const a=X(x);line(a,t,a,b);label(a,b+20,tick(x),{'text-anchor':'middle'});}
  line(l,t,l,b,{stroke:'#7387a5'});line(l,b,r,b,{stroke:'#7387a5'});
  label((l+r)/2,b+43,mobile&&view==='hr'?'Temperature (K) · hotter ←':v.xt,{'text-anchor':'middle','font-weight':600});
  const defs=el('defs');const clip=el('clipPath',{id:'stellar-plot-clip'},undefined,defs);el('rect',{x:l,y:t,width:r-l,height:b-t},undefined,clip);
  const marks=el('g',{'clip-path':'url(#stellar-plot-clip)'});
  if(reference){
    if(view==='hr'){
      const guides=[['Main sequence',[[42000,5.5],[10000,1.8],[5772,0],[3000,-3]],'#619fe8',-12],['Giants',[[5300,1.4],[4200,2.4],[3500,3.6]],'#e7a784',-12],['Supergiants',[[40000,5.6],[10000,5.3],[3500,5.0]],'#e6c366',-12]];
      for(const [n,p,c,dy] of guides){
        path(p,{stroke:c,'stroke-width':12,opacity:.25,'data-guide':n},marks);
        const xy=p[n==='Giants'?2:1];
        label(X(xy[0]),Y(xy[1])+dy,n,{'font-size':mobile?9:11,'text-anchor':'middle',fill:c});
      }
    } else if(view==='structure'){
      const min=10**v.xa[0],max=10**v.xa[1];
      for(const d of [0,3,6,9,13,17]){
        const rad=m=>Math.cbrt(3*m*MSUN/(4*Math.PI*10**d))/1000;
        path([[min,rad(min)],[max,rad(max)]],{stroke:'#829dbc',opacity:.56,'stroke-dasharray':'2 6','data-guide':'density'},marks);
        const y=Y(rad(max));if(y>t+10&&y<b-8)label(r-4,y-4,'ρ '+power(d),{'text-anchor':'end','font-size':10,fill:'#bfd0e7'});
      }
      path([[min,schwarzschildKm(min)],[max,schwarzschildKm(max)]],{stroke:'#ff9ac5','stroke-width':2,'stroke-dasharray':'8 5','data-guide':'schwarzschild'},marks);
    } else {
      for(const ratio of [0.01,0.1,1,10]) {
        path(v.xa.map(x=>[10**x,logEddington(10**x)+lg(ratio)]),{stroke:'#f5d778','stroke-width':ratio===1?2:1,'stroke-dasharray':ratio===1?'8 5':'3 6',opacity:ratio===1?1:.45,'data-guide':'eddington'},marks);
      }
      const x=mobile?10:100;label(X(x),Y(logEddington(x))-7,'L Edd (H)',{'text-anchor':'end','font-size':12,fill:'#f5d778'});
    }
  }
  const visible=selected?records.filter(r=>r.id===selected):records;
  let count=0;
  for(const rec of visible){
    const q=(rec[view]??[]).map(p=>validCoordinate(p,view,rec)?p:null);
    if(!q.some(Boolean)) continue;
    count++;
    const s=String(rec.evidence??'').toLowerCase(), schematic=/schemat|illustrativ/.test(s);
    const measured=!schematic&&(/measur|reference/.test(s)||rec.reference);
    const model=!schematic&&/mist|numerical|model/.test(s);
    const uncertain=/candidate|theoret|uncertain/.test(s);
    const color=palette[rec.group]??'#aeb5ff';
    const group=el('g',{'data-object':rec.id},undefined,marks);
    el('title',{},rec.name+' · '+(rec.evidence??'schematic')+(rec.sourceIds?.length?' · '+rec.sourceIds.join(', '):''),group);
    const step=selected?Math.max(0,Math.min(1,Number.isFinite(progress)?progress:1))*(q.length-1):q.length-1;
    const part=q.slice(0,Math.floor(step)+1),a=q[Math.floor(step)],z=q[Math.floor(step)+1],f=step%1;
    if(f&&a&&z)part.push([10**(lg(a[0])+f*(lg(z[0])-lg(a[0]))),v.logY?10**(lg(a[1])+f*(lg(z[1])-lg(a[1]))):a[1]+f*(z[1]-a[1])]);
    path(part,{stroke:color,'stroke-width':selected?3:1.6,'stroke-dasharray':uncertain?'2 5':model||measured?undefined:'7 4',opacity:selected?1:.82},group);
    const pts=part.filter(Boolean);
    for(const p of pts.length>1?[pts[0],pts.at(-1)]:pts){
      const x=X(p[0]),y=Y(p[1]),radius=selected?5:3.4;
      const point=view==='structure'&&isHorizon(rec)
        ?el('path',{d:'M'+x+' '+(y-radius-1)+' l'+(radius+1)+' '+(radius+1)+' l'+(-radius-1)+' '+(radius+1)+' l'+(-radius-1)+' '+(-radius-1)+' Z',fill:'#090f1c',stroke:color,'stroke-width':2},undefined,group)
        :el('circle',{cx:x,cy:y,r:radius,fill:uncertain?'#090f1c':color,stroke:uncertain?color:'#090f1c','stroke-width':1.4},undefined,group);
      const values=view==='hr'?p[0].toPrecision(4)+' K; log₁₀ L/L☉ '+p[1].toFixed(2):
        view==='structure'?p[0].toPrecision(4)+' M☉; '+p[1].toPrecision(4)+' km'+(isHorizon(rec)?'; horizon, no material density':'; mean density '+meanDensitySI(...p).toExponential(2)+' kg m⁻³'):
        p[0].toPrecision(4)+' M☉; log₁₀ L (erg/s) '+p[1].toFixed(2);
      el('title',{},rec.name+' · '+values,point);
    }
  }
  if(view==='accretion'&&eddington&&positive(eddington.massSolar)&&Number.isFinite(eddington.logLergSec)){
    const e=el('circle',{cx:X(eddington.massSolar),cy:Y(eddington.logLergSec),r:6,fill:'#fff',stroke:'#f5d778','stroke-width':2,'data-calculator':'true'},undefined,marks);
    el('title',{},'Calculator · '+eddington.massSolar+' M☉ · '+eddington.ratio+' × L Edd',e);
  }
  if(!count){
    const y=t+30;el('rect',{x:l+5,y:y-20,width:r-l-10,height:32,rx:7,fill:'#131f34'});
    label((l+r)/2,y+2,selected?'No coordinates for this entry':'No coordinates in this filtered view',{'text-anchor':'middle', 'font-size':12});
  }
  label(l,b+69,view==='structure'?'ρ guides: kg m⁻³ · pink = Schwarzschild radius':view==='accretion'?'L Edd assumes spherical ionised hydrogen':'Dashed: schematic · dotted: candidate',{'font-size':12});
  label(l,b+90,view==='structure'?'Horizon diamonds are not material surfaces':view==='accretion'?'White point: calculator, not an observation':'Model and measured data are labelled in the catalogue',{'font-size':12,fill:'#9db1cc'});
  return {count,view};
}
