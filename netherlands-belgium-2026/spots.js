// Day and original event position keep the recovered itinerary order.
const sights = {
  "07-20": {
    10: [["餐飲","De Hallen 美食廳","Foodhallen at De Hallen","west-2","舊電車車庫改建的室內美食廳，原行程列為第一晚晚餐備案。鐵構屋頂下有多個攤位，同行者可以各自選餐。","An indoor food hall in a converted tram depot and the original first-night dinner option. The stalls beneath the steel roof let everyone choose their own meal.","Foodhallen Amsterdam"]]
  },
  "07-21": {
    1: [
      ["景點","鹿特丹方塊屋","Cube Houses","west-3","黃色立方體斜架在柱上，像一排住宅樹冠。從 Blaak 站步行就到，抬頭可以看見各戶傾斜的窗和入口。","Yellow cubes lean on pillars like a canopy of houses. Look up at the angled windows and entrances just outside Blaak station.","Cube Houses Rotterdam"],
      ["景點","Markthal 市集大廳","Markthal","west-4","巨大的拱形建築把餐飲攤位放在街區中央。走入大廳後抬頭看整面穹頂壁畫，再逛底層的熟食與食品攤。","This giant arch shelters food stalls in the heart of the district. Look up at the mural covering the vault, then browse the counters below.","Markthal Rotterdam"],
      ["景點","鹿特丹舊港","Oude Haven","west-5","方塊屋背後就是舊港。沿碼頭可以看停泊的老船，水面另一側是白色的 Witte Huis，適合接在市集後散步。","The Old Harbour sits behind the Cube Houses. Historic boats line the quay, and the white Witte Huis anchors the view across the water.","Oude Haven Rotterdam"]
    ],
    2: [["景點","博伊曼斯典藏庫","Depot Boijmans Van Beuningen","west-6","碗形鏡面外牆映出 Museumpark。館內的重點是藝術品如何分類、保存與修復，從典藏庫的角度看博物館平常的工作。","The mirrored bowl reflects Museumpark. Inside, the focus is how a museum stores, preserves and restores works of art.","Depot Boijmans Van Beuningen"],["餐飲","Dudok 蘋果派","Dudok apple pie","","原筆記把這家鹿特丹咖啡館列為蘋果派備選，可接在市政廳一帶的散步動線上。","The Rotterdam notes list this café as an apple-pie stop near the city hall walk.","Dudok Rotterdam"]]
  },
  "07-22": {
    1: [["景點","莫瑞泰斯皇家美術館","Mauritshuis","west-7","霍夫池畔的宅邸收藏荷蘭黃金時代畫作。《戴珍珠耳環的少女》是行程中最值得留時間看的作品之一。","This mansion beside the Hofvijver houses Dutch Golden Age paintings, including Vermeer’s Girl with a Pearl Earring.","Mauritshuis Den Haag"],["景點","梅斯達赫全景畫","Panorama Mesdag","museum-3","從圓形展廳中央眺望一整圈海岸畫面，沙丘、海面與漁村連成一幅舊日的席凡寧根。","From the centre of the rotunda, a continuous painting of dunes, sea and fishing village surrounds you with historic Scheveningen.","Panorama Mesdag"]],
    2: [["景點","席凡寧根海灘","Scheveningen Beach","west-8","從海牙市中心轉電車到岸邊，沿海濱步道走到伸入北海的碼頭。原行程把 Simonis 海鮮排在海港一側。","A tram ride from central The Hague reaches the promenade and the pier jutting into the North Sea. The original plan included seafood at Simonis by the harbour.","Scheveningen Pier"]]
  },
  "07-23": {
    1: [["景點","高達起司市場","Gouda Cheese Market","cities-0","市集以老市政廳為背景，可看成排的橘黃起司輪與傳統交易示範。原筆記也把焦糖煎餅列為伴手禮。","Rows of orange cheese wheels and traditional trading demonstrations fill the square in front of the old town hall. The notes also set aside time for stroopwafels.","Gouda Cheese Market"]],
    6: [["景點","台夫特古城與藍陶","Delft Old Town & Delftware","cities-1","從 Markt 市集廣場看新教堂與市政廳，再轉入古城運河巷。沿途可逛藍白陶器店，對照台夫特藍陶常見的花草與風景紋樣。","Start at Markt between Nieuwe Kerk and the town hall, then turn into the old canalside lanes. Blue-and-white Delftware shops display floral and landscape motifs.","Markt Delft"]]
  },
  "07-24": {
    4: [["景點","格拉斯萊河岸","Graslei","cities-2","根特舊港的階梯山牆屋沿水排列。從聖米歇爾橋往下看，河岸兩側與歷史中心的塔樓可以同框。","Stepped-gable houses line Ghent’s historic waterfront. St Michael’s Bridge frames both banks and the old town towers.","Graslei Ghent"],["景點","聖巴夫主教座堂","St Bavo’s Cathedral","cities-3","這座哥德式主教座堂收藏范艾克兄弟的《根特祭壇畫》。教堂、鐘樓和聖尼古拉教堂的塔樓相距不遠。","The Gothic cathedral houses the Van Eyck brothers’ Ghent Altarpiece. Its tower stands close to the city belfry and St Nicholas’ Church.","St Bavo Cathedral Ghent"],["景點","根特伯爵城堡","Gravensteen","cities-4","城堡緊鄰根特舊城，石砌城牆和垛口保存了中世紀堡壘的輪廓。由水邊可看見厚重城牆與市區街道緊貼的景象。","The fortress rises directly beside the old town. Its ramparts and crenellations show how close medieval defences sit to today’s streets.","Gravensteen Ghent"]]
  },
  "07-25": {
    1: [["景點","布魯日市集廣場與鐘樓","Bruges Markt & Belfry","cities-6","市集廣場以高聳鐘樓為中心，周圍是山牆建築。沿 Breidelstraat 步行即可接到城堡廣場。","The belfry rises above gabled houses around Markt. Nearby Breidelstraat leads to Burg Square.","Belfry of Bruges"],["景點","城堡廣場","Burg Square","extra-1","緊鄰市集廣場，站在廣場可對照布魯日市政廳的哥德式立面與周邊不同年代的建築。","Next to Markt, the square brings the Gothic city hall into view alongside buildings from different periods.","Burg Square Bruges"],["景點","聖血教堂","Basilica of the Holy Blood","extra-0","教堂藏在城堡廣場一角，深色雕飾立面與旁邊淺色的市政廳很容易辨認。","Look for the basilica’s dark sculpted façade in a corner of Burg Square, beside the pale city hall.","Basilica of the Holy Blood Bruges"]],
    3: [["景點","玫瑰碼頭","Rosary Quay","cities-7","這個運河轉角可同時看到磚造山牆、橋與水面倒影，是布魯日古城散步路線最有代表性的視角之一。","A bend in the canal frames brick gables, bridges and reflections, one of the most recognisable views on the old-town walk.","Rozenhoedkaai Brugge"],["景點","貝居安會院","Beguinage","extra-2","沿著會院的白色屋舍和內庭慢慢走，從熱鬧的舊城街道轉進安靜庭院。","White houses and a quiet inner garden mark a change of pace from the busy old-town streets.","Begijnhof Brugge"],["景點","愛之湖","Minnewater","cities-8","從貝居安會院往南接到愛之湖，沿林蔭道和石橋看水岸、柳樹與水鳥。","South of the Beguinage, shady paths and a stone bridge frame the lake, willows and waterbirds.","Minnewaterpark Bruges"]]
  },
  "07-26": {
    1: [["景點","布魯塞爾大廣場","Grand Place","border-0","哥德式市政廳與雕飾華麗的行會建築圍住整座廣場。從拱廊方向走進廣場，先看屋頂金飾，再靠近看各棟的立面細節。","The Gothic town hall and ornate guildhalls enclose the square. Approach from the galleries, then look for gilded roof details and individual façades.","Grand Place Brussels"],["景點","皇家聖于貝爾拱廊","Royal Saint-Hubert Galleries","border-1","玻璃拱頂下是一整排巧克力店、咖啡館和櫥窗。拱廊就在大廣場周邊，適合接著走，也能避雨。","Chocolate shops and cafés sit beneath a long vaulted glass roof. The galleries are steps from Grand Place and make a covered continuation of the walk.","Royal Gallery of Saint Hubert Brussels"]]
  },
  "07-27": {
    2: [["景點","迪南城堡","Citadel of Dinant","border-3","城堡立在默茲河邊的岩壁上，往下看得到河道、彩色房屋與聖母教堂。由河岸回望則可把教堂塔樓和岩壁攝入同一個畫面。","The citadel sits on a cliff over the Meuse, looking down on the river, colourful houses and collegiate church. From the bank, the tower and cliff line up in one view.","Citadelle de Dinant"],["景點","戴高樂橋","Charles de Gaulle Bridge","museum-4","橋上可見彩色薩克斯風雕塑，呼應發明家阿道夫・薩克斯的家鄉。沿橋走到對岸，可回望教堂與城堡。","Colourful saxophone sculptures recall Adolphe Sax, the instrument’s inventor and a native of Dinant. Cross for a view back toward the church and citadel.","Pont Charles de Gaulle Dinant"]],
    3: [["景點","杜爾布伊","Durbuy","border-4","比利時亞登一帶的河谷小鎮，舊城有窄巷和石造屋。自駕筆記把它列為河谷路線的備選停靠點。","A riverside Ardennes town with narrow lanes and stone houses. It appeared in the driving notes as an optional valley stop.","Durbuy Belgium"]]
  },
  "07-28": {
    1: [["景點","聖彼得山北洞穴","North Caves, Sint Pietersberg","border-7","過去採石留下的地下通道。導覽沿石灰岩巷道進入山體，能看到人工開鑿的整齊切面。業者隔天寄來參觀後致謝信。","Guides lead visitors through limestone tunnels left by quarrying. The straight-cut walls show how the stone was worked. A follow-up email documents the visit.","North Caves Maastricht Underground"]],
    2: [["景點","天堂書店","Boekhandel Dominicanen","border-8","書店開在舊多明我會教堂裡，書架夾在石柱與高挑拱頂之間。從書架望向上方，仍能看到原本教堂的空間比例。","A bookshop fills a former Dominican church, with shelves between stone pillars and a high vaulted ceiling. Look up from the shelves to appreciate the church’s original proportions.","Boekhandel Dominicanen Maastricht"]]
  },
  "07-29": {
    2: [["景點","烏特勒支舊運河","Oudegracht","north-0","這段運河的水邊有一層低於街面的碼頭，舊倉庫入口貼著水道。從碼頭往上回到街面，還能繞進古城小巷。","The canal has a lower wharf level beneath the street, with former warehouse doors facing the water. Steps link the wharves with the old-town streets above.","Oudegracht Utrecht"],["景點","主教座堂花園","Pandhof van de Dom","extra-3","烏特勒支主教座堂一側的小庭院，石雕拱廊圍著花圃。原筆記把它列進古城散步路線。","A small courtyard beside Utrecht’s cathedral, with carved Gothic arches around the garden.","Pandhof van de Dom Utrecht"]],
    3: [["景點","梵谷森林與庫勒慕勒美術館","Hoge Veluwe & Kröller-Müller Museum","north-1","美術館位在高費呂沃國家公園內，館藏有梵谷作品，戶外還有大型雕塑園。原行程預留半天結合森林與展館。","The museum inside Hoge Veluwe National Park pairs Van Gogh paintings with an outdoor sculpture garden. The original plan set aside half a day for the park and galleries.","Kröller-Müller Museum"]]
  },
  "07-30": {
    1: [["景點","德哈爾城堡","De Haar Castle","north-2","紅磚塔樓、吊橋與護城河圍出城堡的外觀，周圍有可散步的花園。當天訊息提到這是第一站。","Red-brick towers, a bridge and a moat frame the castle, surrounded by gardens. A same-day message named it as the first stop.","Kasteel de Haar"]],
    4: [["景點","羊角村","Giethoorn","north-3","茅草屋沿狹窄運河排列，中間以小橋相連。當天訊息提到接著到羊角村，晚上回烏特勒支。","Thatched houses line narrow canals connected by footbridges. A same-day message mentioned Giethoorn after the castle and an evening return to Utrecht.","Giethoorn"]]
  },
  "07-31": {
    2: [["景點","阿克馬起司市場","Alkmaar Cheese Market","north-4","Waagplein 廣場的起司搬運與稱重是看點，背景是歷史秤量所。原行程把它排在回阿姆斯特丹之後的早上。","At Waagplein, the historic weighing house forms the backdrop to cheese carrying and weighing. The itinerary put it on the morning back in Amsterdam.","Alkmaar Cheese Market"],["景點","贊丹風車村","Zaanse Schans","north-5","沿著贊河看風車、綠色木屋與河岸步道。風車隔水排列，走一段村內步道就能從不同角度看見。","Windmills, green wooden houses and a riverside trail line the Zaan. A short walk through the village offers different vantage points across the water.","Zaanse Schans"]],
    9: [["活動","Our World Pride Opening Event","Our World Pride Opening Event","museum-6","7/31 晚上的活動票券留有紀錄，地點為 Lijnbaansgracht 運河旁的 Melkweg。","The July 31 evening ticket names Melkweg, the venue on the Lijnbaansgracht canal.","Melkweg Amsterdam"]]
  },
  "08-01": {
    0: [["活動","WorldPride 運河遊行","WorldPride Canal Parade","north-6","阿姆斯特丹以水上船隊為特色的遊行。原行程留了下午在運河旁看彩虹主題船隊的時間。","Amsterdam’s parade moves by boat along the canals. The original itinerary set aside the afternoon for viewing the rainbow flotilla from the bank.","Prinsengracht Amsterdam"]]
  },
  "08-02": {
    0: [["景點","Broek in Waterland","Broek in Waterland","museum-2","北荷蘭水鄉小鎮，沿著平靜水道可看彩色木屋。原郊遊路線把它和艾登、沃倫丹排在一起。","Colourful wooden houses line quiet waterways in this North Holland village. The original outing grouped it with Edam and Volendam.","Broek in Waterland"],["景點","艾登","Edam","museum-1","老橋、運河與階梯山牆構成艾登舊城的街景。原規劃在這裡散步，也把起司店列入停靠點。","Old bridges, canals and stepped gables shape Edam’s centre. The original plan included a walk and a cheese-shop stop.","Edam Netherlands"],["景點","沃倫丹","Volendam","north-7","港邊有漁船、木屋和海鮮小店，原行程把這裡排在艾登之後。最適合看風景的一段就在碼頭邊。","Fishing boats, wooden houses and seafood shops line the harbour. The itinerary put Volendam after Edam, with time on the waterfront.","Volendam Haven"]],
    1: [["活動","World Pride Sunday Daytime Rave","World Pride Sunday Daytime Rave","museum-5","票券列出的週日白天場在 WestWeelde，位於 Westergas 舊工業建築群。原規劃同日另有郊遊路線。","The Sunday daytime ticket lists WestWeelde, within the former industrial Westergas complex. The original itinerary also had a countryside option that day.","WestWeelde Amsterdam"]],
    2: [["活動","WorldPride Closing · The AFTER","WorldPride Closing · The AFTER","museum-5","閉幕活動票券記載 23:59 開始，場地位於 WesterUnie 一帶，時間跨到隔天。","The closing-event ticket lists a 23:59 start in the WesterUnie area, continuing into the next day.","WesterUnie Amsterdam"]]
  },
  "08-03": {
    0: [["景點","荷蘭國家博物館","Rijksmuseum","north-8","國家博物館以荷蘭黃金時代藝術著稱。當天你在林布蘭《夜巡》前詢問過作品導覽；從博物館廣場可看到紅磚正面。","The national museum is known for Dutch Golden Age art. A message from the gallery mentions Rembrandt’s The Night Watch. Museumplein frames the red-brick façade.","Rijksmuseum Amsterdam"]],
    1: [["景點","梵谷博物館","Van Gogh Museum","museum-0","可循著作品與書信看梵谷由荷蘭到法國的創作轉變。博物館就在 Museumplein，能和國家博物館接在同一段步行路線。","Paintings and letters show how Van Gogh’s work changed from the Netherlands to France. The museum is on Museumplein, a short walk from the Rijksmuseum.","Van Gogh Museum Amsterdam"]]
  }
};
