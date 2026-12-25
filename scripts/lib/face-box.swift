// Prints one line per image path given: "x y w h" of the largest face (fractions, origin top left), or "none".
import Foundation
import ImageIO
import Vision

for path in CommandLine.arguments.dropFirst() {
  let request = VNDetectFaceRectanglesRequest()
  if let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
     let image = CGImageSourceCreateImageAtIndex(source, 0, nil) {
    try? VNImageRequestHandler(cgImage: image).perform([request])
  }
  let boxes = (request.results ?? []).map(\.boundingBox)
  if let b = boxes.max(by: { $0.width * $0.height < $1.width * $1.height }) {
    print(b.minX, 1 - b.maxY, b.width, b.height)
  } else {
    print("none")
  }
}
