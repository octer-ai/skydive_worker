const byId=id=>document.getElementById(id)
const links=[...document.querySelectorAll('.choices a')]
function show(){
 const hash=location.hash
 const active=links.find(a=>a.hash===hash)
 for(const link of links) link.toggleAttribute('aria-current',link===active)
 byId('feedback').hidden=!active
 if(active){
  active.setAttribute('aria-current','true')
  byId('verdict').textContent=active.dataset.explain
  byId("feedback").scrollIntoView({block:"nearest"})
 }
 byId('lang').hash=active?hash:''
}
window.addEventListener('hashchange',show)
show()
