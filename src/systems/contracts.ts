type Ledger={z:number;cash:number;orders?:Record<number,number>}
const buyers=['Pottery yard','Brickworks','Reservoir crew']
export function order(state:Ledger){
  const sales=state.orders?.[state.z]??0
  const step=(30+state.z*15)*2**state.z
  const number=Math.floor(sales/step)
  const bonus=Math.floor(step/4)
  const label=buyers[number%buyers.length]+' · $'+sales%step+'/$'+step+' · +$'+bonus
  return {step,number,bonus,label}
}
export function deliver(state:Ledger,value:number){
  const before=order(state)
  state.orders??={}
  state.orders[state.z]=(state.orders[state.z]??0)+value
  const reward=(order(state).number-before.number)*before.bonus
  state.cash+=reward
  return reward?' · Order bonus +$'+reward:''
}