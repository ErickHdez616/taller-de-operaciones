// Small, deliberately bounded replicas of the first two exercises.
export function quote(missing) {
  if (!Number.isInteger(missing) || missing<1 || missing>24) throw new RangeError('Missing units')
  const plans = [
    {key:'N',quantity:12,price:8,shipping:0},
    {key:'S',quantity:5,price:10,shipping:5}
  ].map(offer=>{
    const packs=Math.ceil(missing/offer.quantity)
    const units=packs*offer.quantity
    return {...offer,packs,units,total:units*offer.price+offer.shipping,extra:units-missing}
  })
  return {missing,plans,best:plans[0].total<plans[1].total?plans[0]:plans[1]}
}
export function menu(state) {
  if(!['menu','asked','out'].includes(state)) throw new RangeError('Unknown state')
  return {
    request:state==='asked',
    blocked:state==='out',
    canReview:state==='asked'
  }
}
export function matchFilters(text,key){
  if(key==='all') return true
  return text.split(' ').includes(key)
}
