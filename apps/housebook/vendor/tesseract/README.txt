Vendored for the device list reader (packet 2.4), loaded only when that screen opens. Apache License 2.0.
tesseract.min.js, worker.min.js: tesseract.js 7.0.0 (npm), dist/ unchanged.
tesseract-core-simd-lstm.js + .wasm: tesseract.js-core 7.0.0 (npm), ONE build only, SIMD with LSTM (every current phone
  browser has WebAssembly SIMD). They sit beside worker.min.js because the core finds its .wasm next to the worker.
lang/eng.traineddata.gz: tessdata_fast eng.traineddata (github tesseract-ocr/tessdata_fast, main), sha256 of the
  uncompressed file 7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2, gzipped here with gzip -9.
