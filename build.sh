#!/bin/sh
set -eu
mkdir -p dist
cp -R *.html css js images hero generated_images favicon* apple-touch-icon.png robots.txt sitemap.xml llms.txt _headers _redirects dist/
