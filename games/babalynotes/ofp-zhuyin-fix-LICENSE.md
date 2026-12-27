# 授權與出處

本套件由三種不同授權的部分組成，各自適用自己的授權。

| 部分 | 在哪裡 | 授權 |
|---|---|---|
| 程式 | ofp-zhuyin-fix.js | MIT（第一節） |
| 讀音資料 | ofp-zhuyin-fix-data.js 的 E 欄位 | 教育部 CC BY-ND 3.0 臺灣（第二節） |
| 字型讀音與補丁字型 | ofp-zhuyin-fix-data.js 的 V、B、T、P、F 欄位 | SIL Open Font License 1.1（第三節） |

## 一、程式（ofp-zhuyin-fix.js）

MIT License

Copyright (c) 2026 歐的樂星球 O's Fun Planet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

「一」「不」變調等單字規則寫在程式裡，是本套件自己加的，不是教育部辭典內容。

## 二、讀音資料（ofp-zhuyin-fix-data.js 的 E 欄位）

中華民國教育部（Ministry of Education, R.O.C.）。《國語辭典簡編本》（版本編號：2014_20260929）網址：http://dict.concised.moe.edu.tw/
授權：創用 CC 姓名標示－禁止改作 3.0 臺灣 http://creativecommons.org/licenses/by-nd/3.0/tw/legalcode

E 欄位只篩選節錄部分詞條，每筆的詞目與音讀原樣照抄，未修改，也不代表教育部認可本套件。
整理讀音（去標點、切音節、挑讀音）由 ofp-zhuyin-fix.js 在使用時進行，不改動資料檔。
教育部《國語辭典簡編本》公眾授權使用說明全文：LICENSE-MOE-國語辭典簡編本公眾授權使用說明.pdf。
E 欄位不適用第一節的 MIT 授權。

## 三、字型讀音與補丁字型（ofp-zhuyin-fix-data.js 的 V、B、T、P、F 欄位）

V、B、T 是從下列字型讀出的讀音對照；P、F 是用下列字型的字形做成的補丁字型「OFP Patch 1」「OFP Patch 2」「OFP Patch 3」（對應芫荽、粉圓、字嗨楷書）。
補丁字型是衍生字型，同樣以 SIL Open Font License 1.1 釋出，不單獨販售，名稱不使用上游的保留字型名稱。

Copyright (c) 2026 歐的樂星球 O's Fun Planet（OFP Patch 1-3 衍生部分）

上游字型：
- 芫荽注音 Bpmf Iansui：Copyright 2025 The Iansui Project Authors (https://github.com/ButTaiwan/iansui)；注音版 https://github.com/ButTaiwan/bpmfvs
- 注音粉圓 Bpmf Huninn：Copyright 2025 But Ko (https://github.com/ButTaiwan/bpmfvs)；內含 jf open 粉圓：Copyright (c) 2020-2024 The jf open huninn font is redistributed by justfont Co., LTD., with Reserved Font Names 'open huninn' and 'huninn'；Copyright (c) 2011-2016 The Varela Round Project Authors, with Reserved Font Names 'Varela' and 'Varela Round'
- 字嗨注音標楷 Bpmf Zihi Kai Std：Copyright 2020 But Ko (https://github.com/ButTaiwan/bpmfvs)；內含 Source Han Serif：Copyright 2014-2019 Adobe, with Reserved Font Name 'Source'

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
