let zh=storage.getItem('atlas.language')==='zh',dict={},originals=new WeakMap();
const zEpisodes=[["逃跑的紙船","小喬船長","西雅圖","弟弟把最後一封信摺成紙船，一陣風吹過，船就掉進海裡了！渡輪快開了，怎麼辦？","搜尋浪花","跟著海鷗","看見普吉特海灣上那片黃色小帆了嗎？快抓住紙船！","海鷗在碼頭邊掉了個黃色的東西。快抓住紙船！","信還是乾的！我們駕著渡輪，穿過普吉特海灣去送信吧！","船鐘響了兩聲，小班打開紙船。裡面畫了一棵好高好高的樹，樹頂竟然躲進了雲裡！","紙船"],["看不見樹頂的樹","護林員小碧","舊金山","西雅圖寄來的畫，怎麼只畫了半棵樹？另一半被風吹走了嗎？快幫我找一顆毬果！","抬頭找找","沿著小徑找","你仰頭一看，帽子掉了，一顆毬果也跟著掉下來！","小夥伴探頭看看樹根。蕨類植物後面藏著一顆毬果！","是海岸紅杉！找出紅杉、海獺和黑熊，一起完成森林壁畫吧。","小碧展開第二張紙，又展開第三張，整棵樹終於拼好了！最後一卷裡藏著一顆條紋石頭。","毬果"],["顛倒的大峽谷","阿里","大峽谷","博物館的模型散了！河流跑到天上，天空卻掉到了地底。找到失蹤的化石，才能修好模型！","沿著條紋找","尋找貝殼","跟著岩石上的條紋走。找找有螺旋花紋的石頭！","沙漠裡怎麼有貝殼？很久以前，這裡曾是海洋。找出螺旋化石吧！","來重建峽谷模型吧！先放最古老的岩層，再一層一層往上疊。","小小的科羅拉多河又流過模型了。博物館的小火車出發了，可是汽笛怎麼不響了？","化石"],["無聲快車","老路車長","紐約市","模型地鐵裡坐滿了要去港口演奏的小小音樂家。哨子不見了，大家都不知道何時出發！","跟著銅管樂隊","沿著鐵軌找","小喇叭金光閃閃，有一把金色的小哨子比它們還亮！","月台轟隆隆地震動，一把哨子從長椅底下滾了出來！","上車囉！把列車開到港口車站，讓音樂家在自由女神像旁演奏吧！","樂隊吹了三個長音。溫哥華的聽眾寄來一段錄音，這位歌手竟然住在海裡！","哨子"],["海底的歌聲","小梅","溫哥華","水下麥克風錄到一陣合唱。會是虎鯨嗎？我把望遠鏡忘在岸邊了！","觀察港口","找找樹叢","水邊有東西在閃！趁漲潮前，快拿回望遠鏡。","一隻白頭海鵰飛過樹梢。牠停過的樹枝下方，就是望遠鏡！","一起記錄卑詩省海岸的野生動物。找出虎鯨、黑熊和白頭海鵰。","高高的黑色背鰭劃過海面。我們把錄音寄到東邊，送給五大湖的朋友。","望遠鏡"],["湖上的大烏龍","諾亞","多倫多","聽了小梅的錄音，我好像在安大略湖看見虎鯨了！可是這裡是淡水呀！你看得到那艘紅色獨木舟嗎？","看看高塔旁","觀察水波","順著加拿大國家電視塔的倒影看。紅色獨木舟就在那裡！","水波散開，像個大大的尖角。快抓住尖角前的紅色獨木舟！","一起划回碼頭，看看那片巨大的黑色背鰭到底是什麼！","原來是模型船的帆！一片紅楓葉飄進獨木舟，還帶來魁北克市的晚餐邀請函。","獨木舟"],["午夜大餐","蘿絲主廚","魁北克市","大家好！冬季遊行快結束了。我的祕密食譜寫在紅楓葉上，剛才一陣風竟然吹進廚房！","打開百葉窗","檢查食品櫃","一片鮮紅的葉子飛過屋頂。快接住它！","食品櫃的門一開，楓葉就從鼻子前面飛過去了！","我的肉汁乳酪薯條食譜！需要熱薯條、乳酪塊和肉汁。你能湊齊嗎？","大家都捧著熱騰騰的一碗。小客人把餐巾摺成橘色蝴蝶，說起一段往南的旅程。","楓葉"],["蝴蝶郵局","露絲","墨西哥市","每年，帝王斑蝶都會飛到墨西哥中部的山區。今天紙蝴蝶遊行就要開始，一隻紙偶卻逃走了！","沿著花朵找","跟著音樂走","小夥伴在花叢旁看見橘色的翅膀。快抓住紙蝴蝶！","咚，咚！鼓響了兩聲，橘色的紙翅膀飛過廣場！","你救了遊行！幫紙偶師傅準備玉米餅、豆子和辣椒，一起吃飯吧。","紙蝴蝶張開翅膀，裡面畫著我們去過的每一站。露絲摺了一艘新紙船，要送回西雅圖！","紙蝴蝶"]],zTour=[["美國","從太平洋岸出發！美國西北部出現了一封沒寫地址的信。","華盛頓州就在加拿大南邊。往山脈西邊看，普吉特海灣旁就是西雅圖。","小喬撿到一封摺成紙船的信。上面寫著，找出那艘永遠不會起飛的飛碟！","太空針塔","細長柱子上的飛碟","太空針塔是為了一九六二年的世界博覽會而建的。小喬看見另一個圓圓的東西，會轉卻不會飛！","西雅圖大摩天輪","岸邊會轉的大輪子","摩天輪蓋在碼頭上。坐到最高處就能看見整片海灣。咦，一小片黃色的東西飄過去了！","普吉特海灣","藍色水面上的白帆","帆船順風前進。同一陣風也吹走了小喬的紙船。我們能把它找回來嗎？"],["美國","小班的信打開來，是一幅樹的圖畫。從華盛頓州沿太平洋往南走，經過奧勒岡州。","加州沿著太平洋延伸。舊金山就在海灣旁，船隻從巨大的橋下通過。","小碧拿到半張畫和一個謎語。我有兩座塔，穿著橘色外衣，船從腳下過。我是誰？","金門大橋","用纜索連起來的兩座橘色高塔","金門大橋橫跨海灣通往太平洋的入口。橋塔撐起主纜索，往下看看吧！","太平洋海岸","拍打岩石的白色浪花","浪花拍上岸，涼霧飄進森林，帶來水分。小碧聽到身後傳來咚的一聲。","海岸紅杉","左邊巨大的樹幹","海岸紅杉能長得比其他樹都高。畫裡，森林和橋靠得好近。一顆小毬果掉在腳邊了！"],["美國","圖畫背面有一條藍絲帶，切過彩色蛋糕。我們往美國西南部的內陸出發！","亞利桑那州在加州東邊。這次要去州北邊的大峽谷，一條又深又長的山谷。","阿里的模型整個倒過來了！河流跑到天上了，你能找到它原來的位置嗎？","峽谷岩壁","層層相疊的粉紅色和橘色條紋","這些條紋是岩層，許多是泥沙長年堆積形成的。這裡最古老的岩層在最底下。","科羅拉多河","谷底的藍絲帶","河水經過數百萬年的侵蝕，慢慢切開岩石。藍絲帶應該放在深深的谷底！","峽谷邊緣","葉子像劍的植物","有些沙漠植物用厚厚的葉子儲水。阿里指著卡片上的螺旋圖案。這裡曾經是海洋嗎？"],["美國","阿里的模型火車失去了聲音。下一場音樂會在美國另一頭的大西洋岸！","紐約是州名，也是城市名。州府是奧爾巴尼，紐約市在州的南端。","樂手們弄丟了路線圖。票上寫著，去找那位在水面上高舉火光的女士！","自由女神像","港口高舉的火炬","這是法國送給美國的禮物。女神站在自由島上，樂手們要在對岸演奏。","曼哈頓","頂端有尖塔的摩天大樓","曼哈頓是一座島，也是紐約市五個行政區之一。熱鬧的街道下方藏著鐵軌！","地鐵入口","通往地下的樓梯","地鐵在許多街道下方行駛。老路聽到階梯上傳來叮的一聲，是他的哨子！"],["加拿大","加拿大傳來音樂會的回音。我們橫越大陸，回到太平洋。海上好像有誰在跟著唱歌！","卑詩省是加拿大最西邊的省。溫哥華在華盛頓州北邊，省會是維多利亞。","小梅錄到吱、喀，接著嘩啦一聲。是船嗎？那些白帆整個早上都沒動呢！","加拿大廣場","碼頭邊尖尖的白帆","白帆竟然是建築物的一部分！加拿大廣場不會開走。小梅把麥克風轉向山區。","北岸山脈","森林上方的積雪","山脈在港口北邊，水從山上往海裡流。碼頭底下又傳來喀的一聲！","港灣","白帆下的藍色水面","虎鯨發出喀喀聲，聽回音找食物。小梅看見背鰭了！快到岸邊看仔細。"],["加拿大","小梅把錄音往東寄到安大略省。有個男孩說，從窗戶就能看見同一種動物！","安大略省緊鄰五大湖中的四個。多倫多在安大略湖畔，加拿大首都渥太華也在這一省。","諾亞看到黑色三角形滑過湖面。淡水湖裡有虎鯨？這可有點奇怪！","加拿大國家電視塔","有圓形觀景台的高塔","電視塔高高聳立在多倫多市區。站在觀景台上，諾亞可以看見遠方的湖面。","安大略湖","城市高樓下的湖水","安大略湖是淡水湖，虎鯨通常住在海裡。還有什麼東西有一片不會彎的鰭呢？","尼加拉瀑布","像白色布幕一樣落下的水","畫裡把兩個地方放在一起了。瀑布在多倫多南邊的美加邊界。湖邊還有一艘紅色獨木舟！"],["加拿大","獨木舟載著一封法文邀請函。沿著水路往東北走，進入魁北克省。","魁北克市是魁北克省的省會。從城裡可以俯瞰聖羅倫斯河，河水從五大湖流向大西洋。","太陽下山就要開宴了。蘿絲把食譜放在一座沒有國王的城堡裡。該去哪裡找？","芳堤娜城堡飯店","綠色屋頂和尖塔","看起來像城堡，原來是飯店！廚房的窗戶開著，一片紅葉飄向河邊。","聖羅倫斯河","山坡下的小船帆","船隻沿河駛向大西洋。風又把食譜吹回山坡上。聽聽樹葉的沙沙聲。","秋天的樹冠","街道上方一片橘紅色","秋天的楓葉會換上鮮豔的顏色。蘿絲把食譜寫在葉子上。哪片葉子的邊緣有尖角？"],["墨西哥","最後一封信往南飛向墨西哥。它沒有郵票，卻長著翅膀！是誰寄來的呢？","墨西哥市是首都，也是獨立的聯邦行政區。周圍大部分被另一個行政區，墨西哥州包圍。","露絲的遊行需要幫忙。一隻蝴蝶逃走了！怎麼分辨紙蝴蝶和真蝴蝶呢？","大教堂鐘樓","兩座一樣的鐘樓","主教座堂面向憲法廣場。鐘聲響起，橘色翅膀飛過人群！","遠方的山峰","高高的雪峰","墨西哥市位在高海拔的山谷。許多帝王斑蝶在城市西邊的山林過冬。紙蝴蝶應該還在這裡。","城市廣場","鐘樓下方的空地","廣場是大家聚會的地方。舞者集合了！一抹橘色後面拖著一條線，那一定是露絲的紙偶！"]],zHome=["歡迎回家！我們住在華盛頓州的西雅圖。州府是哪座城市呢？從西雅圖往南找找奧林匹亞。","找到奧林匹亞了！往東看，喀斯喀特山脈攔住了雨雪。看得到那座大火山，雷尼爾山嗎？","翻過山，土地乾燥多了。找找雅基馬，農夫把水引到口渴的蘋果樹旁。","啊！信上畫了一顆小蘋果。雅基馬谷的農夫用灌溉的方式幫果樹澆水。摘三顆紅蘋果帶回西雅圖吧！","翻過山回到派克市場！一九零七年，農夫就開始在這裡賣食物。把蘋果放上秤，讓兩邊平衡。","蘋果底下藏著一條銀色的魚！鮭魚在巴拉德船閘沿著魚梯往上游。幫牠一池一池往上跳！","鮭魚成功了！牠可以游向華盛頓湖了。信上還有最後一張圖，是渡輪！快到艾略特灣找找。","渡輪從西雅圖往西開往班布里奇島。沿著發亮的浮標前進，把信送給小班！"];
const states=['華盛頓州','加州','亞利桑那州','紐約州','卑詩省','安大略省','魁北克省','墨西哥市'];
function pair(en,cn){if(en)dict[en]=cn}
function addPairs(str){str.trim().split('\n').forEach(x=>{let [a,b]=x.split('|');pair(a,b)})}
function configure(){
 episodes.forEach((e,i)=>{
 e.forEach((x,j)=>pair(x,zEpisodes[i][j]));
 let s=stops[i],z=zTour[i];pair(s[0],states[i]);pair(places[i].country,z[0]);s.slice(2,5).forEach((x,j)=>pair(x,z[j+1]));
 s[5].forEach((a,j)=>{a.slice(2).forEach((x,h)=>pair(x,z[4+3*j+h]));pair(a[3]+'. Drag the lens to inspect it, or tap the spot.',z[5+j*3]+'。拖動放大鏡，或直接點選目標。')});
 pair('Almost! Look for the '+e[10]+'!','差一點！再找找'+zEpisodes[i][10]+'！');
 pair(places[i].game,['渡輪船長','紅杉護林員','峽谷探險家','地鐵領航員','海岸生態觀察','五大湖領航員','楓糖廚房','市場小廚師'][i]);
 let words=zFacts[i].split('|');pair(places[i].desc,words[0]);pair(places[i].guide,words[1]);places[i].facts.forEach((f,j)=>pair(f[1],words[j+2]));
 places[i].questions.forEach((q,j)=>[q[0],...q[1],q[3]].forEach((x,h)=>pair(x,zQuiz[i][j][h])));
 });
 homeText.forEach((x,i)=>pair(x,zHome[i]));
}
const zFacts=`探索常綠森林、雪山、渡輪和太平洋西北岸。|歡迎回家！一起到普吉特海灣探索華盛頓州吧！|華盛頓州位於美國西北角，西臨太平洋，北接加拿大。|州府是奧林匹亞，最大的城市是西雅圖。|雷尼爾山是一座巨大的火山。附近海域也是虎鯨的家。|華盛頓州在一八八九年加入美國，州名來自美國首任總統喬治華盛頓。|華盛頓州盛產蘋果。陽光和灌溉讓果園蓬勃生長。
探索海灘、巨木、農田與舊金山的名橋。|化身護林員，尋找紅杉和野生動物！|加州位於美國西岸，奧勒岡州南方。|沙加緬度是州府，洛杉磯和舊金山都是大城市。|金門大橋橫跨舊金山灣通往太平洋的入口。|海岸紅杉是世界上最高的樹種。|淘金熱期間，加州在一八五〇年成為美國的一州。
穿過沙漠，欣賞壯觀的大峽谷。|科羅拉多河雕刻出峽谷，一起找找岩層吧！|亞利桑那州位於美國西南部，南鄰墨西哥。|鳳凰城是州府，也是全州最大的城市。|河水和風化侵蝕經過數百萬年塑造出大峽谷。|索諾蘭沙漠有走鵑和許多適應乾旱的動物。|當地飲食融合了美洲原住民族、墨西哥和其他文化的傳統。
走進大城市，尋找自由女神像和地鐵路線。|上車囉！跟著路線標誌前往目的地。|紐約州位於美國東北部，與加拿大接壤。|紐約州的州府是奧爾巴尼，紐約市是全州最大的城市。|自由女神像矗立在紐約港。|自由女神像是法國送給美國的禮物，在一八八六年揭幕。|紐約市以披薩、貝果和多元文化的美食聞名。
越過國界，探索加拿大的海岸、山脈與森林動物。|到加拿大了！一起搜尋森林和海邊吧。|卑詩省是加拿大最西邊的省，西臨太平洋。|省會是維多利亞，最大城市是溫哥華。|這裡有溫帶雨林和高聳的山脈。|這裡可以找到黑熊、白頭海鵰和虎鯨。|早在加拿大建國前，許多不同的第一民族就生活在這裡，至今仍在此傳承文化。
探索五大湖、多倫多、渥太華和尼加拉瀑布。|加拿大首都就在安大略省。一起駕船探索湖泊吧！|安大略省位於加拿大中部，緊鄰五大湖中的四個。|多倫多是省會，渥太華是加拿大首都。|尼加拉瀑布位於加拿大和美國的邊界。|安大略省有廣大的森林、湖泊和河流。|安大略省和加拿大其他省份都出產楓糖漿。
探索加拿大東部的古城、法語和楓樹林。|你好！一起準備楓糖小屋的傳統料理吧。|魁北克省在加拿大東部，位於紐約州等美國東北部各州的北方。|省會是魁北克市，最大城市是蒙特婁。|法語是魁北克省的官方語言。法文的蹦啾就是你好。|當地盛產楓糖漿，也以薯條、乳酪塊和肉汁做成的特色料理聞名。|一六〇八年，尚普蘭在原住民族早已生活的土地上建立魁北克市。
往南探索墨西哥的城市、古文明、生態和料理。|你好，小探險家！邊做料理邊認識墨西哥吧！|墨西哥在北美洲，位於美國南方。|墨西哥的首都是墨西哥市。|墨西哥市建在阿茲特克帝國首都特諾奇提特蘭的舊址上。|帝王斑蝶會飛到墨西哥中部過冬。|玉米、豆子和辣椒是許多墨西哥料理的重要食材。`.split('\n');
const zQuiz=`州府在哪裡？|西雅圖|奧林匹亞|斯波坎|州府是奧林匹亞，最大城市才是西雅圖。/哪種動物住在附近海域？|虎鯨|長頸鹿|袋鼠|虎鯨生活在太平洋西北岸。/華盛頓州北邊緊鄰哪一國？|墨西哥|加拿大|巴西|華盛頓州和加拿大共享邊界。
加州的州府在哪裡？|洛杉磯|沙加緬度|舊金山|洛杉磯雖大，州府卻是沙加緬度。/這裡以哪種樹聞名？|海岸紅杉|只有棕櫚樹|竹子|加州的海岸紅杉是世界上最高的樹種。
什麼力量雕刻出大峽谷？|河流|橋梁|火車|科羅拉多河經過數百萬年的侵蝕形成峽谷。/亞利桑那州的州府是哪裡？|鳳凰城|奧林匹亞|奧爾巴尼|鳳凰城是亞利桑那州的州府。
紐約州的州府是哪裡？|奧爾巴尼|紐約市|波士頓|奧爾巴尼是紐約州的州府。/哪個國家送來自由女神像？|加拿大|法國|墨西哥|法國把這座雕像送給美國。
卑詩省的省會在哪裡？|溫哥華|維多利亞|多倫多|維多利亞是省會，溫哥華的城市規模更大。/卑詩省緊鄰哪個大洋？|大西洋|太平洋|印度洋|卑詩省位於加拿大的太平洋岸。
加拿大的首都在哪裡？|多倫多|渥太華|溫哥華|渥太華是首都，多倫多是安大略省的省會。/尼加拉瀑布位於加拿大和哪一國的邊界？|墨西哥|美國|法國|瀑布橫跨美加邊界。
法語的你好怎麼說？|Bonjour（蹦啾）|Hola（歐拉）|Hello（哈囉）|法語常用蹦啾打招呼。/魁北克省的省會是哪裡？|魁北克市|蒙特婁|渥太華|魁北克市是省會。
墨西哥的首都在哪裡？|蒂華納|墨西哥市|坎昆|墨西哥市是首都。/哪種蝴蝶會遷徙到墨西哥？|帝王斑蝶|鳳蝶|小紅蛺蝶|帝王斑蝶會飛到墨西哥中部。`.split('\n').map(x=>x.split('/').map(y=>y.split('|')));
addPairs(`ATLAS QUEST|地圖奇航
Atlas Quest — North America|地圖奇航・北美洲
NORTH AMERICA|北美洲
North America|北美洲
USA • WASHINGTON • SEATTLE|美國・華盛頓州・西雅圖
▶ Listen to the story|▶ 聽故事
Read on my own|自己閱讀
Choose your next expedition|選擇下一站
Passport|護照
Album|相簿
☰ Map|☰ 地圖
Story album|故事相簿
Boundaries · Natural Earth|地圖資料 · Natural Earth
Natural Earth · N ↑|Natural Earth · 北 ↑
N|北
Play story|開始冒險
Explore & Learn|探索小百科
v0.7 • The Butterfly Post|第 0.7 版・蝴蝶郵局
Choose your explorer|選擇探險家
Listen, discover, play|聽故事、找線索、玩遊戲
Map directions & landmark missions|辨認方向與地標任務
History & geography|歷史與地理
Preview all learning challenges|體驗所有挑戰
Tester|測試員
Pick your travel companion|選擇旅行夥伴
Fox|狐狸
Otter|水獺
Owl|貓頭鷹
Dog|小狗
Curious & quick|好奇又敏捷
Playful water explorer|愛玩水的探險家
Wise navigator|聰明的領航員
Loyal adventure buddy|忠實的冒險夥伴
Your companion travels with you and reacts to discoveries. Each companion helps you search for lost objects.|小夥伴會陪你旅行，和你一起發現新事物，尋找遺失的寶物。
Complete a destination mission to earn its stamp.|完成當地任務，就能獲得紀念章。
Country|國家
Federal entity|聯邦行政區
Capital city|首都
State|州
Province|省
National park|國家公園
City|城市
Find the country on the map|在地圖上找到這個國家
Find the region in gold|找到金色的區域
Land on the marked spot|點選標記，準備降落
Look for…|找找看…
Show me|給我提示
Swipe to look around|滑動看風景
Another clue|下一條線索
You found all three clues. Let’s solve the mystery together.|三個線索都找到了！一起解開謎底吧！
Look around|四處探索
Unfold the letter|打開信件
Stay here|留下探索
Open our album|打開相簿
STAMP EARNED|獲得紀念章
Seattle • Letter delivered|西雅圖・送信成功
The butterfly post is open!|蝴蝶郵局開張了！
Your letters have linked three countries. Choose a story to discover its other path.|你的信串起了三個國家。選一個故事，試試另一條路線。
Pick a chapter. Each story adds a keepsake to your album.|選擇章節，收集每段旅程的紀念品。
Replay Seattle from the start|重玩西雅圖
Map|地圖
Capital|首府
Nature|自然
History|歷史
Food|美食
Landmark|地標
Animals|動物
Culture|文化
Language|語言
▶ Read aloud|▶ 朗讀
Next discovery|下一個發現
Start mission|開始任務
Close|關閉
Read aloud|朗讀
Play voice|播放語音
Pause voice|暫停語音
Resume voice|繼續播放
Replay voice|再聽一次
Retry audio|重試語音
Audio unavailable|無法播放語音
Magnifying glass|放大鏡
Our state capital|我們的州府
The Cascades|喀斯喀特山脈
East of the mountains|山脈東側
Yakima Valley|雅基馬谷
Pike Place Market|派克市場
Ballard Locks|巴拉德船閘
Elliott Bay|艾略特灣
Bainbridge Island|班布里奇島
Mount Rainier|雷尼爾山
Yakima|雅基馬
Look southwest of Seattle for the capital.|往西雅圖的西南方找州府。
Find the peak between Olympia and Yakima.|找找奧林匹亞和雅基馬之間的山峰。
Go east, to the right of the mountain.|往東走，到山的右邊。
Olympia is the capital. Seattle is Washington’s largest city.|奧林匹亞是州府，西雅圖是全州最大的城市。
Mount Rainier is a volcano. Snowmelt feeds rivers below.|雷尼爾山是一座火山。融雪流入山下的河流。
Yakima lies east of the Cascades, in their rain shadow.|雅基馬在山脈東邊的雨影區，山擋住了許多雨水。
Find the volcano|尋找火山
Cross the Cascades|翻越山脈
Visit the orchard|前往果園
The crate is addressed to Pike Place Market, Seattle.|木箱上寫著，送往西雅圖派克市場。
Take the apples west|往西送蘋果
Balanced! A silver fish marks the next stop, the Ballard Locks.|平衡了！銀色小魚指向下一站，巴拉德船閘。
Follow the fish|跟著小魚
Salmon return from salt water to fresh water to lay eggs.|鮭魚從大海游回淡水河裡產卵。
Back to the bay|回到海灣
Elliott Bay is part of Puget Sound. Bainbridge Island lies west of Seattle.|艾略特灣是普吉特海灣的一部分。班布里奇島在西雅圖西邊。
Board the ferry|登上渡輪
Find the ferry|找渡輪
Spot the green and white ferry|找出綠白色渡輪
Practice route · North ↑|模擬航線・北 ↑
Letter delivered! You sailed west. To get home, sail east.|信送到了！剛才往西開，回家要往東開。
Open Ben’s letter|打開小班的信
You crossed Puget Sound from Seattle to Bainbridge Island!|你從西雅圖橫越普吉特海灣，到了班布里奇島！
Your canyon|你的峽谷
Youngest rock|最新的岩層
Middle rock|中間的岩層
Oldest rock|最古老的岩層
Choose a layer to begin|選擇一個岩層
Build the canyon layers from the oldest rock at the bottom to the youngest at the top.|從底部最古老的岩層，疊到頂部最新的岩層。
Try again. In this simplified rock-layer model, older layers sit below younger ones.|再試試。這個模型中，古老的岩層在下面。
You built the layers in order! Younger layers usually sit above older layers in undisturbed rock.|順序正確！沒有被翻動的岩層，越上面通常越新。
Perfect! Add the next layer.|太好了！再加一層。
Tap the three species that live in this region.|點選三種生活在這裡的生物。
Build poutine: find its three main ingredients.|找出製作肉汁乳酪薯條的三種食材。
Build a simple corn tortilla and bean meal: choose corn tortilla, beans and chiles.|準備玉米餅大餐，選出玉米餅、豆子和辣椒。
Redwood|紅杉
Sea otter|海獺
Penguin|企鵝
Black bear|黑熊
Polar bear|北極熊
Bald eagle|白頭海鵰
Fries|薯條
Cheese curds|乳酪塊
Gravy|肉汁
Corn tortilla|玉米餅
Beans|豆子
Chiles|辣椒
You found the three local species!|你找到了三種當地生物！
Wonderful! Your recipe is complete.|太棒了！料理完成！
Explorer Challenge|探險家挑戰
Show what you learned|試試你的身手
▶ Read question|▶ 朗讀題目
Take your time!|慢慢想！
Got it|知道了
Passport stamp earned!|獲得護照紀念章！
EXPEDITION COMPLETE|探險完成
Next destination|下一站
Guide your boat to the gold tile.|把船開到金色方格。
Guide your train to the gold tile.|把列車開到金色方格。
Use the direction buttons to reach the destination.|用方向鍵前往目的地。
That path is blocked. Try a different compass direction.|這條路不通，換個方向試試。
Excellent navigation! You followed the directions to your destination.|方向正確！你到達目的地了。
Tap a neighboring square to move one step.|點選旁邊的格子，前進一步。
↑ N|↑ 北
← W|← 西
↓ S|↓ 南
E →|東 →
north|北
south|南
east|東
west|西
Try a glowing spot.|試試發亮的位置。
Swim up • 1 to 4|沿著水花向上游
Drag or tap • 1 to 4|拖船或點發光浮標
Play Mission|開始任務
Simplified expedition map of North America|北美洲探險地圖`);
function tr(s){
 if(!zh||!s)return s;let x=s.trim().replace(/\s+/g,' ');if(!/[A-Za-z]/.test(x))return s;
 let t=dict[x];if(!t){
 t=x.replace(/^(.*) • Discovery (\d+) of (\d+)$/, '$1・發現 $2 / $3').replace(/(\d+) stamps?/,'$1 枚紀念章').replace(/(\d+) of (\d+) apples/,'蘋果 $1 / $2').replace(/(\d+) of 3 layers/,'岩層 $1 / 3').replace(/(\d+) of 8/,'$1 / 8').replace(' / 3 discoveries',' / 3 個發現').replace('CHAPTER ','章節 ').replace('Travel album ·','旅行相簿・').replace('’s Explorer Passport',' 的探險護照').replace('Travel to ','前往').replace('Meet ','去見').replace('Pick apple ','摘蘋果 ').replace('Basket •','果籃・').replace('Pools •','水池・').replace('West ←','往西 ←').replace(/Try pool (\d+) first/,'先跳到第 $1 池').replace('Steer to buoy ','前往浮標 ').replace('Great choice! ','選對了！找到').replace(' found.','了。').replace('Not quite! ','再想想！').replace(' is not a native species you would look for here.','並非當地原生物種。').replace('That is not one of the ingredients for this recipe.','這道菜不需要這個食材。').replace(' Keep exploring.','繼續找找！').replace('Let’s learn it together: ','一起看看！').replace(' Try again!','再試一次！').replace('Correct! ','答對了！').replace('Great! You moved ','你往').replace('. Keep going!','邊走了一格！').replace(/^Find /,'找出').replace(/ ✓$/,' ✓');
 for(let k of Object.keys(dict).sort((a,b)=>b.length-a.length))if(k.length>1&&t.includes(k))t=t.split(k).join(dict[k])
 }
 return s.replace(s.trim(),t)
}
function localize(node){
 if(!node||['SCRIPT','STYLE','SVG'].includes(node.nodeName)||node.closest?.('[data-raw],svg'))return;
 if(node.nodeType===3){if(node.parentNode?.nodeName==='SCRIPT'||node.parentNode?.closest?.('[data-raw],svg'))return;let p=originals.get(node);if(!p||node.data!==p.last)p={en:node.data};p.last=tr(p.en);originals.set(node,p);if(p.last!==node.data)node.data=p.last;return}
 if(node.nodeType!==1)return;
 for(let a of ['aria-label','title'])if(node.hasAttribute(a)){let v=node.getAttribute(a),key='data-orig-'+a;if(!node.hasAttribute(key)||v!==tr(node.getAttribute(key))&&v!==node.getAttribute(key)&&/[a-z]/i.test(v))node.setAttribute(key,v);let value=tr(node.getAttribute(key));if(value!==v)node.setAttribute(a,value)}
 node.childNodes.forEach(localize)
}
function language(){
 zh=!zh;storage.setItem('atlas.language',zh?'zh':'en');stopVoice();applyLang();if(!stage.hidden&&!$("launch")&&!modal.classList.contains('open')&&autoVoice&&hasVoice())playCue()
}
function applyLang(){
 document.documentElement.lang=zh?'zh-Hant-TW':'en';document.title=tr('Atlas Quest — North America');
 localize(document.body);document.querySelectorAll('[data-switch]').forEach(b=>b.textContent=zh?'English':'國語');draw();resizeStory();
 if($('listen'))$('listen').hidden=!hasVoice();if($('view')?.querySelector('canvas')){let c=$('view').querySelector('canvas');chartAt(c,c.clientWidth,c.clientHeight,ep,['country','region','city'].indexOf(step))}
}
function monitor(){
 configure();new MutationObserver(rs=>{for(let r of rs){if(r.type==='childList')r.addedNodes.forEach(localize);else localize(r.target)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']});
 applyLang()
}
addPairs(`Read story aloud|朗讀故事
Washington|華盛頓州
Oldest rock|最古老的岩層
Great Wheel|西雅圖大摩天輪
The coast-to-coast letter|橫越美國的信
The mystery recording|神祕的錄音
Wings across borders|飛越國界的翅膀`)
