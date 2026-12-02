import {describe,it,expect} from 'vitest';
// @ts-expect-error Local ESM build guard has no TypeScript declaration.
import {findProvisional,validateContent} from '../../scripts/check-content.mjs';
describe('bloqueio de conteúdo de produção',()=>{
  it('encontra provisórios aninhados em objetos e listas sem bloquear confirmados',()=>{
    expect(findProvisional({title:{value:'OK',status:'confirmado'},scenes:[{text:{value:'Pendente',status:'provisorio',nota:'Aprovar'}}]})).toEqual([{path:'content.scenes.0.text',note:'Aprovar'}]);
  });
  it('inclui a pendência mesmo se a nota estiver vazia',()=>{
    expect(findProvisional({asset:{status:'provisorio'}})).toEqual([{path:'content.asset',note:'Aprovação pendente.'}]);
  });
  it('não permite liberar produção com status inválido ou provisório sem nota',()=>{
    expect(validateContent({a:{value:'Texto',status:'aprovado'},b:{value:'Texto',status:'provisorio'}})).toHaveLength(2);
    expect(validateContent({a:{value:'Texto',status:'confirmado'}})).toEqual([]);
  });
});
