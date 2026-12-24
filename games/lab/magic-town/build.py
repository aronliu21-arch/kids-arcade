#!/usr/bin/env python3
"""Builds index.html. The dress-up doll is cut out of Runway Sketchbook's source at build time."""
import pathlib
H=pathlib.Path(__file__).resolve().parent
R=H.parents[1]/'runway-sketch'/'src'/'js'
a=(R/'01-part.js').read_text(); a=a[a.index('const PAL='):]
b=(R/'02-MX.js').read_text(); c=(R/'03-A.js').read_text()
d=(R/'04-ORDER.js').read_text()
o=d[:d.index('function maker(')]; f=d[d.index('function figureSVG'):]
doll=("var DOLL=(function(){\n"+a+"\n"+b+"\n"+c+"\n"+o+"\n"+f+
 "\nreturn {CAT:CAT,find:find,figure:function(L){return figureSVG(L)},"
 "thumb:function(cat,id){var it=find(cat,id),old=look;look={col:{},pat:{},acc:[],hair:'pony'};look[cat]=id;"
 "var h=['back','main','front'].map(function(l){return piece(cat,id,l)}).join('');look=old;"
 "return '<svg viewBox=\"'+(it.vb||CAT[cat].vb)+'\">'+DEFS+h+'</svg>';}};})();\n")
s=(H/'src'/'shell.html').read_text()
s=s.replace('/*CSS*/',(H/'src'/'game.css').read_text()).replace('/*DOLL*/',doll).replace('/*GAME*/',(H/'src'/'game.js').read_text())
(H/'index.html').write_text(s)
print(len(s),'bytes')
