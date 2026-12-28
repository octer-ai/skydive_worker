// Check only the geometry of the exercise. No file content is transmitted.
function checkBoard(scene) {
  if(scene?.type!=='excalidraw'||!Array.isArray(scene.elements))return null
  const rows = new Map(scene.elements.filter(e=>e&&!e.isDeleted).map(e=>[e.id,e]))
  const valid=e=>e&&[e.x,e.y,e.width,e.height].every(Number.isFinite)&&e.width>0&&e.height>0&&!e.angle
  const cards=['poster','quote']
  const lanes=['inbox','review','wait','sent']
  if(![...lanes,...cards].every(id=>valid(rows.get(id))))return null
  return cards.map((id,i)=>{
    const zone=rows.get(lanes[i+1])
    const card=rows.get(id)
    const inside=(item,area)=>valid(item)&&item.x>=area.x&&item.y>=area.y&&item.x+item.width<=area.x+area.width&&item.y+item.height<=area.y+area.height
    return inside(card,zone)&&['-tab',0,1,2,3].every(s=>{
      const part=rows.get(id+s)
      return valid(part)&&part.x>=card.x&&part.x<card.x+card.width&&part.y>=card.y&&part.y<card.y+card.height
    })
  })
}
