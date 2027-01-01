// Generate synthetic text blocks for testing OCR. Run from this directory on macOS.
import AppKit
let cases = ["alice": "420 80", "ben": "384 116", "stale": "336 164",
             "crossed": "480 20", "bad-sum": "384 120", "missing": "420"]
for (name, pair) in cases {
    let values = pair.split(separator: " ")
    let image = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 740, pixelsHigh: 250,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: image)
    NSColor.white.setFill()
    NSRect(x: 0, y: 0, width: 740, height: 250).fill()
    let style: [NSAttributedString.Key: Any] = [.font: NSFont(name: "HelveticaNeue-Medium",size: 67)!,
        .foregroundColor: NSColor(red:0.045,green:0.19,blue:0.16,alpha:1)]
    for (i, value) in values.enumerated() {
        let y = CGFloat(134 - 99*i)
        (i == 0 ? "TOTAL" : "LEFT").draw(at: NSPoint(x: 54, y: y),withAttributes:style)
        String(value).draw(at:NSPoint(x: 544, y:y), withAttributes:style)
    }
    NSGraphicsContext.restoreGraphicsState()
    try image.representation(using:.png,properties:[:])!.write(to: URL(fileURLWithPath:name+".png"))
}
