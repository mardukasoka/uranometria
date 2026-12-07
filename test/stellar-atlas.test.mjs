import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { CATALOGUE, SOURCES } from '../web/cosmic-web/diagrams/stellar-catalogue.mjs';
import { MODEL_TRACKS, MODEL_SOURCES } from '../web/cosmic-web/diagrams/stellar-models.mjs';
import { isHorizon, logEddington, meanDensitySI, schwarzschildKm, validCoordinate } from '../web/cosmic-web/diagrams/stellar-charts.mjs';

const records = [...CATALOGUE, ...MODEL_TRACKS];
const lookup = id => records.find(r => r.id === id);
const keys = new Set(Object.keys({...SOURCES, ...MODEL_SOURCES}));
const directories = new URL('../web/cosmic-web/diagrams/', import.meta.url);

test('catalogue IDs, source links and coordinate domains are valid', () => {
  assert.equal(new Set(records.map(r=>r.id)).size, records.length);
  for(const r of records){
    assert.match(r.id,/^[a-z0-9-]+$/);
    assert.ok(r.name && r.description && r.evidence && r.group,r.id);
    assert.ok(r.sourceIds?.length,r.id);
    for(const s of r.sourceIds)assert.ok(keys.has(s),r.id+': '+s);
    for(const view of ['hr','structure','accretion'])
      for(const p of r[view]??[])if(p!==null) assert.ok(validCoordinate(p,view,r),r.id+': '+view);
  }
});
test('complex sources and horizons have no fictitious temperature', () => {
  for(const id of ['black-hole','cygnus-x1','bbh','dwarf-nova','disk','jets','microquasar','xray-binary']){
    const r=lookup(id);assert.ok(r,id);assert.equal(r.hr?.length??0,0,id);
  }
  assert.equal(isHorizon(lookup('black-hole')),true);
  assert.equal(validCoordinate([5772,0],'hr',{component:'horizon'}),false);
  assert.equal(validCoordinate([5772,0],'hr',{component:'accretion disk'}),false);
});
test('SI reference conversions match analytic values', () => {
  assert.ok(Math.abs(schwarzschildKm(1) - 2.95325)<1e-5);
  assert.ok(Math.abs(meanDensitySI(1,695700) - 1409.78)<0.1);
  assert.ok(Math.abs(logEddington(10) - 39.1003705451)<1e-9);
  assert.ok(Math.abs(lookup('neutron-star').hr[0][1]+0.5717878)<1e-6);
  assert.ok(Math.abs(lookup('neutron-star').hr.at(-1)[1]+4.5717878)<1e-6);
  assert.ok(Number.isNaN(meanDensitySI(1,0)));
});
test('numerical tracks carry sources, finite data and increasing sampled age', () => {
  assert.equal(MODEL_TRACKS.length,7);
  assert.deepEqual(lookup("mist-v1-0-1").hr[6],[5846.85,.041021]);
  assert.equal(lookup("mist-v1-0-8").eep.at(-1),808);
  assert.deepEqual(lookup("sonora-0-015").hr.at(-1),[325,-7.015]);
  assert.deepEqual(lookup("stelum-1").hr.at(-1),[4983.29,-4.483634]);
  for(const r of MODEL_TRACKS){
    assert.match(r.evidence,/Numerical model/i);
    assert.ok(r.hr.length>2);
    assert.equal(r.agesGyr.length,r.hr.length,r.id);
    r.agesGyr.forEach((age,i)=>{assert.ok(age>=0 && (!i||age>r.agesGyr[i-1]),r.id);});
  }
});
test('all companion relative assets and original-page crosslinks exist', () => {
  const html=readFileSync(new URL('stellar-transitions.html',directories),'utf8');
  for(const [,href] of html.matchAll(/(?:href|src)="(\.[^"]+)"/g)){
    const url=new URL(href,directories);
    assert.ok(existsSync(url), href);
  }
  assert.match(readFileSync(new URL('index.html',directories),'utf8'),/href="\.\/stellar-transitions\.html"/);
});
