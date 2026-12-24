#!/usr/bin/env python3
"""Builds index.html. The dress-up doll is cut out of Runway Sketchbook's source at build time."""
import pathlib
H=pathlib.Path(__file__).resolve().parent
R=H.parents[1]/'runway-sketch'/'src'/'js'
a=(R/'01-part.js').read_text(); a=a[a.index('const PAL='):]
b=(R/'02-MX.js').read_text(); c=(R/'03-A.js').read_text()
d=(R/'04-ORDER.js').read_text()
o=d[:d.index('function maker(')]; f=d[d.index('function figureSVG'):]
import re
# soft volume: shadow lower right, highlight upper left on every piece
F=('<filter id="wc" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/>'
 '<feOffset in="b" dx="-3" dy="-2.5" result="o1"/><feComposite in="SourceAlpha" in2="o1" operator="out" result="m1"/><feFlood flood-color="#3b1450" flood-opacity=".55"/><feComposite in2="m1" operator="in" result="dark"/>'
 '<feOffset in="b" dx="3" dy="2.5" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="m2"/><feFlood flood-color="#ffffff" flood-opacity=".65"/><feComposite in2="m2" operator="in" result="light"/>'
 '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dark"/><feMergeNode in="light"/></feMerge></filter>')
o=re.sub(r'<filter id="wc".*?</filter>',lambda m:F,o)
# shorter body: head and torso as drawn, legs at 68% height
SHORT=('''function short(L){FACE.skin=L.skin!=null?L.skin:1;try{CAST.nora.skin=SK();}catch(e){}var s=figureSVG(L),i=s.indexOf('>')+1,inner=s.slice(i,s.lastIndexOf('</svg>'));
return '<svg viewBox="0 0 200 342" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nora"><svg x="0" y="0" width="200" height="200.8" viewBox="0 0 200 200.8" preserveAspectRatio="none">'+inner+
'</svg><svg x="0" y="200" width="200" height="122.4" viewBox="0 200 200 180" preserveAspectRatio="none">'+inner+'</svg></svg>';}''')
doll=("var DOLL=(function(){\n"+a+"\n"+b+"\n"+c+"\n"+o+"\n"+f+"\n"+SHORT+
 "\nreturn {CAT:CAT,find:find,figure:short,skins:SKINS.map(function(s){return s[0]}),"
 "thumb:function(cat,id){var it=find(cat,id),old=look;look={col:{},pat:{},acc:[],hair:'pony'};look[cat]=id;"
 "var h=['back','main','front'].map(function(l){return piece(cat,id,l)}).join('');look=old;"
 "return '<svg viewBox=\"'+(it.vb||CAT[cat].vb)+'\">'+DEFS+h+'</svg>';}};})();\n")
s=(H/'src'/'shell.html').read_text()
s=s.replace('/*CSS*/',(H/'src'/'game.css').read_text()).replace('/*DOLL*/',doll).replace('/*GAME*/',(H/'src'/'game.js').read_text())
(H/'index.html').write_text(s)
print(len(s),'bytes')
