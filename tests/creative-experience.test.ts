import test from 'node:test';
import assert from 'node:assert/strict';
import { museKey, museIntroduction } from '../src/lib/creative-guide';
import { previewAllowance, selectedVersion, versionHistory, worldChoices } from '../src/lib/creative-versions';

test('Muse keeps each service separate and tolerates trailing slash variants', () => {
  assert.notEqual(museKey('/name-plates/'), museKey('/caricatures/'));
  assert.equal(museKey('/name-plates/'), museKey('/name-plates'));
  assert.match(museIntroduction('/name-plates/', 'mr', 'Photo'), /नाव/);
  assert.match(museIntroduction('/digital-prints/', 'hi', 'Photo'), /चित्र/);
});

test('Room handoff preselects the right type and carries the size and finish', () => {
  const choice = worldChoices(new URLSearchParams('source=artzy-world&room=Living+room&inspiration=Abstract+Indian+landscape&size=45x60cm&frame=none&finish=digital&palette=earth&vastu=not-requested'));
  assert.equal(choice?.purpose, 'Home artwork');
  assert.equal(choice?.style, 'Modern abstract');
  assert.equal(choice?.output, 'Digital artwork');
  assert.match(choice?.story || '', /Living room · 45x60cm/);
  assert.equal(choice?.palette, 'earth');
  assert.equal(worldChoices(new URLSearchParams('room=Office')), null);
  const params = new URLSearchParams('source=artzy-world&inspiration=Floral&palette=original');
  const selected = {inspiration:'Floral', number:2, palette:['gold','ivory'], time:Date.now()};
  assert.match(worldChoices(params,selected)?.story || '', /gold, ivory · ArtzyAI version 2/);
  assert.equal(worldChoices(params,{...selected,inspiration:'Different'})?.palette, 'original');
  assert.equal(worldChoices(params,{...selected,time:0})?.palette, 'original');
});

test('Version comparisons preserve earlier artwork and only attach the chosen brief', () => {
  const first = {assetId:'one',number:1,style:'lotus',previewUrl:'/1',primary:'घर',secondary:'',key:'A'};
  const second = {...first, assetId:'two',number:2,previewUrl:'/2',key:'B'};
  const versions = versionHistory([first],second);
  assert.equal(versions.length,2);
  assert.equal(selectedVersion(versions,'one','A')?.primary,'घर');
  assert.equal(selectedVersion(versions,'one','B'),undefined);
  assert.equal(selectedVersion([second],'one','A'),undefined);
  assert.equal(versionHistory(versions,second).length,2);
});

test('Use the smaller of the service and the local session allowance', () => {
  assert.equal(previewAllowance(5,1),1);
  assert.equal(previewAllowance(null,0),0);
  assert.equal(previewAllowance(0,2),0);
  assert.equal(previewAllowance(null,null),null);
});
