import test from 'node:test';
import assert from 'node:assert/strict';
import {followupRows,followupKind} from '../src/modules/execution/application/followupElements.ts';

test('separa registros heredados sin cambiar índices, códigos ni campos históricos',()=>{
  const rows=[{code:'1',componentOrIndicator:'Indicadores básicos FMAM',targets:'Meta',results:'Histórico'}, {code:'2',componentOrIndicator:'Componente 1: Gobernanza',targets:'Histórico',results:'Resultado'}, {code:'3',componentOrIndicator:'Título técnico',targets:'',results:'Resultado'}, {code:'4',kind:'indicator',componentOrIndicator:'Componente mencionado en indicador',targets:'Meta',results:''}];
  const snapshot=structuredClone(rows);
  assert.deepEqual(followupRows(rows,'indicator',['Título técnico']).map(r=>r.index),[0,3]);
  assert.deepEqual(followupRows(rows,'component',['Título técnico']).map(r=>r.index),[1,2]);
  assert.deepEqual(rows,snapshot);
  assert.equal(followupKind({kind:'component',componentOrIndicator:'Nombre editado'}),'component');
});
