#!/bin/bash
# zihin.c -> zihin.wasm (kitaplıksız, tek başına)
cd "$(dirname "$0")"
clang --target=wasm32 -O3 -ffast-math -mbulk-memory -nostdlib -fvisibility=hidden \
  -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,-z,stack-size=65536 -o zihin.wasm zihin.c && ls -l zihin.wasm
