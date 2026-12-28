// Run from this directory with 'swift render.swift' on macOS.
import AppKit
struct Entry: Decodable {
    let number: Int
    let handle, date, sha, en, zh: String
}
func ink(_ n: Int) -> NSColor {
    NSColor(srgbRed: CGFloat(n >> 16)/255, green: CGFloat((n >> 8)&255)/255, blue: CGFloat(n&255)/255, alpha: 1)
}
let items=try JSONDecoder().decode([Entry].self,from:Data(contentsOf:URL(fileURLWithPath:"entries.json")))
for e in items {
  for cn in [false,true] {
    let img=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:1280,pixelsHigh:540,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:img)
    let base=ink(0x0C2F34), light=ink(0xF4F9EF), gray=ink(0xAFCEC6)
    let accent=ink([4:0xAFE49C,5:0xFFD590,7:0xA8DDFF,11:0x75E7C5,13:0xFFBFA3,14:0xCEBCFF][e.number] ?? 0x75E7C5)
    func box(_ x:CGFloat,_ y:CGFloat,_ w:CGFloat,_ h:CGFloat,_ r:CGFloat,_ color:NSColor){
      color.setFill()
      NSBezierPath(roundedRect:NSRect(x:x,y:y,width:w,height:h),xRadius:r,yRadius:r).fill()
    }
    func txt(_ s:String,_ x:CGFloat,_ y:CGFloat,_ size:CGFloat,_ weight:NSFont.Weight,_ color:NSColor,_ maxW:CGFloat,_ mono:Bool=false){
      var pts=size
      while pts>=20 {
        let font=mono ? NSFont.monospacedSystemFont(ofSize:pts,weight:weight) : NSFont.systemFont(ofSize:pts,weight:weight)
        let a:NSAttributedString=NSAttributedString(string:s,attributes:[.font:font,.foregroundColor:color])
        if a.size().width<=maxW {
          a.draw(at:NSPoint(x:x,y:y));return
        }
        pts-=1
      }
      fatalError("Oversized text")
    }
    func line(_ a:CGPoint,_ b:CGPoint,_ width:CGFloat,_ color:NSColor){
      let p=NSBezierPath();p.move(to:a);p.line(to:b);p.lineCapStyle = .round;p.lineWidth=width;color.setStroke();p.stroke()
    }
    box(0,0,1280,540,26,base)
    for x in stride(from:836,through:1240,by:26){
      for y in stride(from:110,through:410,by:26){box(CGFloat(x),CGFloat(y),3,3,1.5,ink(0x295558))}
    }
    box(54,433,12,43,6,accent)
    txt("Octer / skydive_worker",84,431,36,.semibold,light,700)
    txt(cn ? "已合并  #"+String(e.number) : "MERGED  #"+String(e.number),971,436,28,.semibold,accent,261,true)
    txt("@"+e.handle,51,274,76,.bold,light,809)
    txt(cn ? e.zh:e.en,55,180,49,.medium,accent,793)
    line(CGPoint(x:55,y:122),CGPoint(x:1222,y:122),2,ink(0x32565B))
    txt(cn ? "开源贡献" : "OPEN SOURCE CONTRIBUTION",56,47,25,.semibold,gray,590,!cn)
    txt(e.date+"   /   "+String(e.sha.prefix(7)),836,47,25,.regular,gray,393,true)
    line(CGPoint(x:956,y:194),CGPoint(x:956,y:359),13,gray)
    let curve=NSBezierPath()
    curve.move(to:CGPoint(x:956,y:195))
    curve.curve(to:CGPoint(x:1130,y:277),controlPoint1:CGPoint(x:956,y:258),controlPoint2:CGPoint(x:1130,y:207))
    curve.curve(to:CGPoint(x:956,y:359),controlPoint1:CGPoint(x:1130,y:342),controlPoint2:CGPoint(x:956,y:296))
    curve.lineWidth=13;accent.setStroke();curve.stroke()
    for y:CGFloat in [194,359]{box(929,y-27,54,54,27,light);box(943,y-13,26,26,13,base)}
    box(1076,223,108,108,54,accent)
    line(CGPoint(x:1107,y:275),CGPoint(x:1124,y:258),10,base)
    line(CGPoint(x:1124,y:258),CGPoint(x:1157,y:294),10,base)
    NSGraphicsContext.restoreGraphicsState()
    try img.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"pr-\(e.number)\(cn ? "-zh" : "").png"))
  }
}
