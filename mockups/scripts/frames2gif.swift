// Stitches numbered PNG frames into a looping GIF, scaled to maxWidth.
// usage: swift frames2gif.swift <frames dir> <out.gif> <fps> <maxWidth>
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count == 5 else { print("usage: frames2gif dir out.gif fps maxWidth"); exit(1) }
let dir = URL(fileURLWithPath: args[1]), fps = Double(args[3])!, maxWidth = Double(args[4])!
let files = try FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)
    .filter { $0.pathExtension == "png" }.sorted { $0.lastPathComponent < $1.lastPathComponent }
guard let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: args[2]) as CFURL, UTType.gif.identifier as CFString, files.count, nil) else { exit(1) }
CGImageDestinationSetProperties(dest, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFLoopCount: 0]] as CFDictionary)
let frame = [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFDelayTime: 1 / fps]] as CFDictionary
let thumb = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceThumbnailMaxPixelSize: maxWidth] as CFDictionary
for file in files {
    guard let src = CGImageSourceCreateWithURL(file as CFURL, nil),
          let image = CGImageSourceCreateThumbnailAtIndex(src, 0, thumb) else { continue }
    CGImageDestinationAddImage(dest, image, frame)
}
guard CGImageDestinationFinalize(dest) else { print("GIF write failed"); exit(1) }
