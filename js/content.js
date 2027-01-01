/* The words. Each word is [characters, jyutping, English, picture].
   Jyutping has one syllable per character, with the tone number (1 to 6) at the end.
   A picture is an emoji, digits such as '20', or 'bao' for Little Bao himself.
   After adding characters, run `python3 tools/fetch_strokes.py` so they can be written. */
(function (LB) {
  const shelf = (id, zh, en, icon, topics) => LB.shelves.push({ id, zh, en, icon, topics });
  const topic = (id, zh, en, icon, words) => ({ id, zh, en, icon, words: words.map(([c, j, e, p]) => ({ c, j, e, p })) });

  shelf('first', '第一步', 'First steps', '🌱', [
    topic('numbers', '數字', 'Numbers', '🔢', [
      ['一', 'jat1', 'one', '1️⃣'], ['二', 'ji6', 'two', '2️⃣'], ['三', 'saam1', 'three', '3️⃣'], ['四', 'sei3', 'four', '4️⃣'], ['五', 'ng5', 'five', '5️⃣'],
      ['六', 'luk6', 'six', '6️⃣'], ['七', 'cat1', 'seven', '7️⃣'], ['八', 'baat3', 'eight', '8️⃣'], ['九', 'gau2', 'nine', '9️⃣'], ['十', 'sap6', 'ten', '🔟']
    ]),
    topic('nature', '大自然', 'Nature', '⛰️', [
      ['日', 'jat6', 'sun', '☀️'], ['月', 'jyut6', 'moon', '🌙'], ['山', 'saan1', 'mountain', '⛰️'], ['水', 'seoi2', 'water', '💧'], ['火', 'fo2', 'fire', '🔥'],
      ['木', 'muk6', 'wood', '🪵'], ['石', 'sek6', 'stone', '🪨'], ['雨', 'jyu5', 'rain', '🌧️'], ['雲', 'wan4', 'cloud', '☁️'], ['花', 'faa1', 'flower', '🌸']
    ]),
    topic('animals', '動物', 'Animals', '🐼', [
      ['貓', 'maau1', 'cat', '🐱'], ['狗', 'gau2', 'dog', '🐶'], ['牛', 'ngau4', 'cow', '🐮'], ['馬', 'maa5', 'horse', '🐴'], ['豬', 'zyu1', 'pig', '🐷'],
      ['羊', 'joeng4', 'sheep', '🐑'], ['雞', 'gai1', 'chicken', '🐔'], ['兔仔', 'tou3 zai2', 'rabbit', '🐰'], ['雀仔', 'zoek3 zai2', 'bird', '🐦'], ['馬騮', 'maa5 lau1', 'monkey', '🐒']
    ]),
    topic('actions', '動作', 'Actions', '🏃', [
      ['行路', 'haang4 lou6', 'walk', '🚶'], ['跑步', 'paau2 bou6', 'run', '🏃'], ['跳', 'tiu3', 'jump', '🦘'], ['游水', 'jau4 seoi2', 'swim', '🏊'], ['跳舞', 'tiu3 mou5', 'dance', '💃'],
      ['瞓覺', 'fan3 gaau3', 'sleep', '😴'], ['食嘢', 'sik6 je5', 'eat', '🍽️'], ['飲水', 'jam2 seoi2', 'drink water', '🚰'], ['唱歌', 'coeng3 go1', 'sing', '🎤'], ['畫畫', 'waak6 waa2', 'draw', '🎨']
    ]),
    topic('more-actions', '更多動作', 'More actions', '🤸', [
      ['笑', 'siu3', 'laugh', '😂'], ['喊', 'haam3', 'cry', '😭'], ['睇書', 'tai2 syu1', 'read', '📖'], ['寫字', 'se2 zi6', 'write', '✍️'], ['洗手', 'sai2 sau2', 'wash hands', '🧼'],
      ['刷牙', 'caat3 ngaa4', 'brush teeth', '🪥'], ['踢波', 'tek3 bo1', 'kick a ball', '⚽'], ['揸車', 'zaa1 ce1', 'drive', '🚗'], ['打電話', 'daa2 din6 waa2', 'make a call', '📞'], ['攬', 'laam2', 'hug', '🤗']
    ])
  ]);

  shelf('me', '我自己', 'All about me', '🙋', [
    topic('body', '身體', 'My body', '✋', [
      ['眼', 'ngaan5', 'eye', '👁️'], ['耳仔', 'ji5 zai2', 'ear', '👂'], ['鼻', 'bei6', 'nose', '👃'], ['口', 'hau2', 'mouth', '👄'], ['牙', 'ngaa4', 'tooth', '🦷'],
      ['舌頭', 'sit3 tau4', 'tongue', '👅'], ['手', 'sau2', 'hand', '✋'], ['手指', 'sau2 zi2', 'finger', '👆'], ['腳', 'goek3', 'foot', '🦶'], ['頭髮', 'tau4 faat3', 'hair', '💇']
    ]),
    topic('family', '屋企人', 'Family', '👪', [
      ['爸爸', 'baa4 baa1', 'dad', '👨'], ['媽媽', 'maa4 maa1', 'mum', '👩'], ['哥哥', 'go4 go1', 'big brother', '👦'], ['家姐', 'gaa1 ze1', 'big sister', '👧'],
      ['爺爺', 'je4 je2', 'grandpa', '👴'], ['嫲嫲', 'maa4 maa4', 'grandma', '👵'], ['嬰兒', 'jing1 ji4', 'baby', '👶'], ['我', 'ngo5', 'me', '🙋']
    ]),
    topic('clothes', '衫褲鞋襪', 'Clothes', '👕', [
      ['衫', 'saam1', 'top', '👕'], ['褲', 'fu3', 'trousers', '👖'], ['裙', 'kwan4', 'dress', '👗'], ['鞋', 'haai4', 'shoes', '👟'], ['襪', 'mat6', 'socks', '🧦'],
      ['帽', 'mou2', 'hat', '🧢'], ['外套', 'ngoi6 tou3', 'coat', '🧥'], ['頸巾', 'geng2 gan1', 'scarf', '🧣'], ['手襪', 'sau2 mat6', 'gloves', '🧤'], ['眼鏡', 'ngaan5 geng2', 'glasses', '👓']
    ]),
    topic('greetings', '打招呼', 'Greetings', '👋', [
      ['你好', 'nei5 hou2', 'hello', '😀'], ['早晨', 'zou2 san4', 'good morning', '🌅'], ['早抖', 'zou2 tau2', 'good night', '🛌'], ['拜拜', 'baai1 baai3', 'bye-bye', '👋'],
      ['唔該', 'm4 goi1', 'thank you, please', '🙏'], ['多謝', 'do1 ze6', 'thank you (for a gift)', '🎁'], ['對唔住', 'deoi3 m4 zyu6', 'sorry', '🥺'], ['唔使客氣', 'm4 sai2 haak3 hei3', 'you’re welcome', '😊'],
      ['生日快樂', 'saang1 jat6 faai3 lok6', 'happy birthday', '🎂']
    ]),
    topic('feelings', '心情', 'Feelings', '😄', [
      ['開心', 'hoi1 sam1', 'happy', '😄'], ['唔開心', 'm4 hoi1 sam1', 'sad', '😢'], ['嬲', 'nau1', 'angry', '😠'], ['驚', 'geng1', 'scared', '😨'], ['攰', 'gui6', 'tired', '😫'],
      ['肚餓', 'tou5 ngo6', 'hungry', '🤤'], ['頸渴', 'geng2 hot3', 'thirsty', '🥤'], ['好笑', 'hou2 siu3', 'funny', '🤣'], ['怕醜', 'paa3 cau2', 'shy', '😳'], ['悶', 'mun6', 'bored', '😑']
    ])
  ]);

  shelf('home', '屋企', 'At home', '🏠', [
    topic('home', '屋企', 'Home', '🏠', [
      ['門', 'mun4', 'door', '🚪'], ['窗', 'coeng1', 'window', '🪟'], ['床', 'cong4', 'bed', '🛏️'], ['櫈', 'dang3', 'chair', '🪑'], ['梳化', 'so1 faa2', 'sofa', '🛋️'],
      ['電視', 'din6 si6', 'TV', '📺'], ['燈', 'dang1', 'light', '💡'], ['電話', 'din6 waa2', 'phone', '📱'], ['鐘', 'zung1', 'clock', '🕰️'], ['鎖匙', 'so2 si4', 'keys', '🔑']
    ]),
    topic('bath', '沖涼', 'Bath time', '🛁', [
      ['沖涼', 'cung1 loeng4', 'have a shower', '🚿'], ['浴缸', 'juk6 gong1', 'bathtub', '🛁'], ['番梘', 'faan1 gaan2', 'soap', '🧼'], ['牙刷', 'ngaa4 caat2', 'toothbrush', '🪥'], ['廁所', 'ci3 so2', 'toilet', '🚽'],
      ['洗頭水', 'sai2 tau4 seoi2', 'shampoo', '🧴'], ['拖鞋', 'to1 haai2', 'slippers', '🩴'], ['鏡', 'geng3', 'mirror', '🪞'], ['廁紙', 'ci3 zi2', 'toilet paper', '🧻']
    ]),
    topic('toys', '玩具', 'Toys', '🧸', [
      ['公仔', 'gung1 zai2', 'teddy', '🧸'], ['波', 'bo1', 'ball', '⚽'], ['積木', 'zik1 muk6', 'blocks', '🧱'], ['氣球', 'hei3 kau4', 'balloon', '🎈'], ['風箏', 'fung1 zang1', 'kite', '🪁'],
      ['車仔', 'ce1 zai2', 'toy car', '🏎️'], ['拼圖', 'ping3 tou4', 'jigsaw', '🧩'], ['機械人', 'gei1 haai6 jan4', 'robot', '🤖'], ['搖搖', 'jiu4 jiu2', 'yo-yo', '🪀'], ['遊戲機', 'jau4 hei3 gei1', 'game console', '🎮']
    ]),
    topic('kitchen', '廚房', 'Kitchen', '🍳', [
      ['碗', 'wun2', 'bowl', '🥣'], ['碟', 'dip2', 'plate', '🍽️'], ['筷子', 'faai3 zi2', 'chopsticks', '🥢'], ['匙羹', 'ci4 gang1', 'spoon', '🥄'], ['叉', 'caa1', 'fork', '🍴'],
      ['刀', 'dou1', 'knife', '🔪'], ['杯', 'bui1', 'cup', '☕'], ['鑊', 'wok6', 'wok', '🍳'], ['煲', 'bou1', 'pot', '🍲'], ['水煲', 'seoi2 bou1', 'kettle', '🫖']
    ])
  ]);

  shelf('eat', '食嘢', 'Let’s eat', '🥢', [
    topic('food', '食物', 'Food', '🍜', [
      ['飯', 'faan6', 'rice', '🍚'], ['麵', 'min6', 'noodles', '🍜'], ['雞蛋', 'gai1 daan2', 'egg', '🥚'], ['麵包', 'min6 baau1', 'bread', '🍞'], ['粥', 'zuk1', 'congee', '🥣'],
      ['餃子', 'gaau2 zi2', 'dumpling', '🥟'], ['魚蛋', 'jyu4 daan2', 'fish balls', '🍢'], ['蛋糕', 'daan6 gou1', 'cake', '🍰'], ['雪糕', 'syut3 gou1', 'ice cream', '🍦'], ['薯條', 'syu4 tiu2', 'chips', '🍟']
    ]),
    topic('fruit', '生果', 'Fruit', '🍎', [
      ['蘋果', 'ping4 gwo2', 'apple', '🍎'], ['香蕉', 'hoeng1 ziu1', 'banana', '🍌'], ['橙', 'caang2', 'orange', '🍊'], ['西瓜', 'sai1 gwaa1', 'watermelon', '🍉'], ['提子', 'tai4 zi2', 'grapes', '🍇'],
      ['士多啤梨', 'si6 do1 be1 lei2', 'strawberry', '🍓'], ['菠蘿', 'bo1 lo4', 'pineapple', '🍍'], ['芒果', 'mong1 gwo2', 'mango', '🥭'], ['雪梨', 'syut3 lei4', 'pear', '🍐'], ['檸檬', 'ning4 mung1', 'lemon', '🍋']
    ]),
    topic('vegetables', '蔬菜', 'Vegetables', '🥕', [
      ['紅蘿蔔', 'hung4 lo4 baak6', 'carrot', '🥕'], ['粟米', 'suk1 mai5', 'corn', '🌽'], ['薯仔', 'syu4 zai2', 'potato', '🥔'], ['番茄', 'faan1 ke2', 'tomato', '🍅'], ['西蘭花', 'sai1 laan4 faa1', 'broccoli', '🥦'],
      ['蘑菇', 'mo4 gu1', 'mushroom', '🍄'], ['青瓜', 'ceng1 gwaa1', 'cucumber', '🥒'], ['茄子', 'ke2 zi2', 'aubergine', '🍆'], ['辣椒', 'laat6 ziu1', 'chilli', '🌶️'], ['洋蔥', 'joeng4 cung1', 'onion', '🧅']
    ]),
    topic('drinks', '飲品', 'Drinks', '🧃', [
      ['水', 'seoi2', 'water', '💧'], ['牛奶', 'ngau4 naai5', 'milk', '🥛'], ['橙汁', 'caang2 zap1', 'orange juice', '🧃'], ['茶', 'caa4', 'tea', '🍵'], ['咖啡', 'gaa3 fe1', 'coffee', '☕'],
      ['珍珠奶茶', 'zan1 zyu1 naai5 caa4', 'bubble tea', '🧋'], ['汽水', 'hei3 seoi2', 'fizzy drink', '🥤'], ['豆漿', 'dau6 zoeng1', 'soy milk', '🫘'], ['椰青', 'je4 ceng1', 'coconut water', '🥥'], ['熱朱古力', 'jit6 zyu1 gu1 lik1', 'hot chocolate', '🍫']
    ]),
    topic('sweets', '甜品', 'Sweets', '🍬', [
      ['糖', 'tong2', 'sweets', '🍬'], ['朱古力', 'zyu1 gu1 lik1', 'chocolate', '🍫'], ['曲奇', 'kuk1 kei4', 'cookie', '🍪'], ['布甸', 'bou3 din1', 'pudding', '🍮'], ['冬甩', 'dung1 lat1', 'doughnut', '🍩'],
      ['波板糖', 'bo1 baan2 tong2', 'lollipop', '🍭'], ['爆谷', 'baau3 guk1', 'popcorn', '🍿'], ['班戟', 'baan1 gik1', 'pancake', '🥞'], ['蛋撻', 'daan6 taat1', 'egg tart', '🥧'], ['杯子蛋糕', 'bui1 zi2 daan6 gou1', 'cupcake', '🧁']
    ])
  ]);

  shelf('out', '周圍去', 'Out and about', '🗺️', [
    topic('transport', '交通工具', 'Getting around', '🚌', [
      ['的士', 'dik1 si2', 'taxi', '🚕'], ['巴士', 'baa1 si2', 'bus', '🚌'], ['地鐵', 'dei6 tit3', 'MTR train', '🚇'], ['電車', 'din6 ce1', 'tram', '🚋'], ['飛機', 'fei1 gei1', 'plane', '✈️'],
      ['船', 'syun4', 'boat', '🚢'], ['單車', 'daan1 ce1', 'bike', '🚲'], ['火車', 'fo2 ce1', 'train', '🚆'], ['私家車', 'si1 gaa1 ce1', 'car', '🚗'], ['消防車', 'siu1 fong4 ce1', 'fire engine', '🚒']
    ]),
    topic('school', '學校', 'School', '🎒', [
      ['書包', 'syu1 baau1', 'school bag', '🎒'], ['書', 'syu1', 'book', '📕'], ['鉛筆', 'jyun4 bat1', 'pencil', '✏️'], ['間尺', 'gaan3 cek2', 'ruler', '📏'], ['剪刀', 'zin2 dou1', 'scissors', '✂️'],
      ['老師', 'lou5 si1', 'teacher', '🧑‍🏫'], ['同學', 'tung4 hok6', 'classmates', '🧑‍🤝‍🧑'], ['校巴', 'haau6 baa1', 'school bus', '🚌'], ['顏色筆', 'ngaan4 sik1 bat1', 'colouring pencils', '🖍️'], ['電腦', 'din6 nou5', 'computer', '💻']
    ]),
    topic('jobs', '職業', 'Jobs', '🧑‍🚒', [
      ['醫生', 'ji1 sang1', 'doctor', '🧑‍⚕️'], ['警察', 'ging2 caat3', 'police officer', '👮'], ['消防員', 'siu1 fong4 jyun4', 'firefighter', '🧑‍🚒'], ['廚師', 'cyu4 si1', 'chef', '🧑‍🍳'], ['老師', 'lou5 si1', 'teacher', '🧑‍🏫'],
      ['機師', 'gei1 si1', 'pilot', '🧑‍✈️'], ['農夫', 'nung4 fu1', 'farmer', '🧑‍🌾'], ['科學家', 'fo1 hok6 gaa1', 'scientist', '🧑‍🔬'], ['太空人', 'taai3 hung1 jan4', 'astronaut', '🧑‍🚀'], ['畫家', 'waa6 gaa1', 'artist', '🧑‍🎨']
    ]),
    topic('instruments', '樂器', 'Instruments', '🎸', [
      ['鋼琴', 'gong3 kam4', 'piano', '🎹'], ['結他', 'git3 taa1', 'guitar', '🎸'], ['鼓', 'gu2', 'drum', '🥁'], ['小提琴', 'siu2 tai4 kam4', 'violin', '🎻'], ['喇叭', 'laa3 baa1', 'trumpet', '🎺'],
      ['色士風', 'sik1 si6 fung1', 'saxophone', '🎷'], ['鈴', 'ling4', 'bell', '🔔'], ['手風琴', 'sau2 fung1 kam4', 'accordion', '🪗'], ['咪', 'mai1', 'microphone', '🎤']
    ]),
    topic('town', '社區', 'Around town', '🏙️', [
      ['公園', 'gung1 jyun2', 'park', '🏞️'], ['醫院', 'ji1 jyun2', 'hospital', '🏥'], ['學校', 'hok6 haau6', 'school', '🏫'], ['超市', 'ciu1 si5', 'supermarket', '🛒'], ['圖書館', 'tou4 syu1 gun2', 'library', '📚'],
      ['銀行', 'ngan4 hong4', 'bank', '🏦'], ['郵局', 'jau4 guk2', 'post office', '🏤'], ['餐廳', 'caan1 teng1', 'restaurant', '🍽️'], ['警署', 'ging2 cyu5', 'police station', '🚓'], ['遊樂場', 'jau4 lok6 coeng4', 'playground', '🛝']
    ]),
    topic('sports', '運動', 'Sports', '⚽', [
      ['足球', 'zuk1 kau4', 'football', '⚽'], ['籃球', 'laam4 kau4', 'basketball', '🏀'], ['游水', 'jau4 seoi2', 'swimming', '🏊'], ['乒乓波', 'bing1 bam1 bo1', 'table tennis', '🏓'], ['羽毛球', 'jyu5 mou4 kau4', 'badminton', '🏸'],
      ['網球', 'mong5 kau4', 'tennis', '🎾'], ['踩單車', 'caai2 daan1 ce1', 'cycling', '🚴'], ['跑步', 'paau2 bou6', 'running', '🏃'], ['排球', 'paai4 kau4', 'volleyball', '🏐'], ['溜冰', 'lau6 bing1', 'skating', '⛸️']
    ])
  ]);

  shelf('wild', '動物大自然', 'Animals and nature', '🐾', [
    topic('zoo', '動物園', 'Zoo', '🦁', [
      ['獅子', 'si1 zi2', 'lion', '🦁'], ['老虎', 'lou5 fu2', 'tiger', '🐯'], ['大象', 'daai6 zoeng6', 'elephant', '🐘'], ['長頸鹿', 'coeng4 geng2 luk2', 'giraffe', '🦒'], ['熊貓', 'hung4 maau1', 'panda', '🐼'],
      ['斑馬', 'baan1 maa5', 'zebra', '🦓'], ['企鵝', 'kei5 ngo2', 'penguin', '🐧'], ['鱷魚', 'ngok6 jyu4', 'crocodile', '🐊'], ['袋鼠', 'doi6 syu2', 'kangaroo', '🦘'], ['河馬', 'ho4 maa5', 'hippo', '🦛']
    ]),
    topic('sea', '海洋', 'In the sea', '🐬', [
      ['魚', 'jyu2', 'fish', '🐟'], ['鯊魚', 'saa1 jyu4', 'shark', '🦈'], ['海豚', 'hoi2 tyun4', 'dolphin', '🐬'], ['鯨魚', 'king4 jyu4', 'whale', '🐳'], ['八爪魚', 'baat3 zaau2 jyu2', 'octopus', '🐙'],
      ['蟹', 'haai5', 'crab', '🦀'], ['蝦', 'haa1', 'shrimp', '🦐'], ['海龜', 'hoi2 gwai1', 'sea turtle', '🐢'], ['龍蝦', 'lung4 haa1', 'lobster', '🦞']
    ]),
    topic('bugs', '蟲蟲', 'Bugs', '🐞', [
      ['蝴蝶', 'wu4 dip2', 'butterfly', '🦋'], ['蜜蜂', 'mat6 fung1', 'bee', '🐝'], ['螞蟻', 'maa5 ngai5', 'ant', '🐜'], ['瓢蟲', 'piu4 cung4', 'ladybird', '🐞'], ['蜘蛛', 'zi1 zyu1', 'spider', '🕷️'],
      ['蚊', 'man1', 'mosquito', '🦟'], ['毛蟲', 'mou4 cung4', 'caterpillar', '🐛'], ['蝸牛', 'wo1 ngau4', 'snail', '🐌'], ['蟋蟀', 'sik1 seot1', 'cricket', '🦗']
    ]),
    topic('plants', '植物', 'Plants and flowers', '🌻', [
      ['樹', 'syu6', 'tree', '🌳'], ['草', 'cou2', 'grass', '🌿'], ['葉', 'jip6', 'leaf', '🍃'], ['玫瑰', 'mui4 gwai3', 'rose', '🌹'], ['向日葵', 'hoeng3 jat6 kwai4', 'sunflower', '🌻'],
      ['鬱金香', 'wat1 gam1 hoeng1', 'tulip', '🌷'], ['仙人掌', 'sin1 jan4 zoeng2', 'cactus', '🌵'], ['種子', 'zung2 zi2', 'seed', '🌱'], ['蓮花', 'lin4 faa1', 'lotus', '🪷'], ['竹', 'zuk1', 'bamboo', '🎋']
    ]),
    topic('weather', '天氣', 'Weather', '🌈', [
      ['太陽', 'taai3 joeng4', 'sun', '🌞'], ['落雨', 'lok6 jyu5', 'raining', '☔'], ['雪', 'syut3', 'snow', '❄️'], ['彩虹', 'coi2 hung4', 'rainbow', '🌈'], ['打風', 'daa2 fung1', 'typhoon', '🌀'],
      ['行雷', 'haang4 leoi4', 'thunder', '⛈️'], ['好熱', 'hou2 jit6', 'hot', '🥵'], ['好凍', 'hou2 dung3', 'cold', '🥶'], ['起風', 'hei2 fung1', 'windy', '🌬️']
    ])
  ]);

  shelf('hk', '香港地', 'Hong Kong', '🏙️', [
    topic('dimsum', '點心', 'Dim sum', '🥟', [
      ['飲茶', 'jam2 caa4', 'yum cha', '🫖'], ['蝦餃', 'haa1 gaau2', 'shrimp dumpling', '🦐'], ['燒賣', 'siu1 maai2', 'siu mai', '🥟'], ['叉燒包', 'caa1 siu1 baau1', 'barbecue pork bun', 'bao'], ['春卷', 'ceon1 gyun2', 'spring roll', '🌯'],
      ['鳳爪', 'fung6 zaau2', 'chicken feet', '🐔'], ['排骨', 'paai4 gwat1', 'spare ribs', '🍖'], ['牛肉球', 'ngau4 juk6 kau4', 'beef balls', '🧆'], ['糯米雞', 'no6 mai5 gai1', 'sticky rice in a leaf', '🍃']
    ]),
    topic('streetfood', '街頭小食', 'Street food', '🍢', [
      ['魚蛋', 'jyu4 daan2', 'fish balls', '🍢'], ['雞蛋仔', 'gai1 daan6 zai2', 'egg waffle', '🧇'], ['碗仔翅', 'wun2 zai2 ci3', 'street soup', '🥣'], ['煎釀三寶', 'zin1 joeng6 saam1 bou2', 'stuffed peppers', '🫑'], ['雪糕車', 'syut3 gou1 ce1', 'ice cream van', '🍦'],
      ['烤番薯', 'haau1 faan1 syu4', 'roast sweet potato', '🍠'], ['炒栗子', 'caau2 leot6 zi2', 'roast chestnuts', '🌰'], ['熱狗', 'jit6 gau2', 'hot dog', '🌭'], ['燒魷魚', 'siu1 jau4 jyu2', 'grilled squid', '🦑']
    ]),
    topic('chachaanteng', '茶餐廳', 'Cha chaan teng', '☕', [
      ['奶茶', 'naai5 caa4', 'milk tea', '☕'], ['檸檬茶', 'ning4 mung1 caa4', 'lemon tea', '🍋'], ['菠蘿包', 'bo1 lo4 baau1', 'pineapple bun', '🍍'], ['菠蘿油', 'bo1 lo4 jau4', 'pineapple bun with butter', '🧈'], ['西多士', 'sai1 do1 si2', 'French toast', '🍞'],
      ['公仔麵', 'gung1 zai2 min6', 'instant noodles', '🍜'], ['火腿通粉', 'fo2 teoi2 tung1 fan2', 'macaroni with ham', '🍝'], ['炒蛋', 'caau2 daan2', 'scrambled eggs', '🍳'], ['三文治', 'saam1 man4 zi6', 'sandwich', '🥪'], ['叉燒飯', 'caa1 siu1 faan6', 'barbecue pork rice', '🍱']
    ]),
    topic('hkplaces', '香港地方', 'Places in Hong Kong', '🌃', [
      ['山頂', 'saan1 deng2', 'the Peak', '🚞'], ['維港', 'wai4 gong2', 'Victoria Harbour', '🌃'], ['天星小輪', 'tin1 sing1 siu2 leon4', 'Star Ferry', '⛴️'], ['叮叮', 'ding1 ding1', 'tram', '🚋'], ['海洋公園', 'hoi2 joeng4 gung1 jyun2', 'Ocean Park', '🎢'],
      ['機場', 'gei1 coeng4', 'airport', '🛫'], ['沙灘', 'saa1 taan1', 'beach', '🏖️'], ['獅子山', 'si1 zi2 saan1', 'Lion Rock', '🦁'], ['街市', 'gaai1 si5', 'wet market', '🥬']
    ]),
    topic('newyear', '農曆新年', 'Lunar New Year', '🧧', [
      ['利是', 'lai6 si6', 'red packet', '🧧'], ['揮春', 'fai1 ceon1', 'New Year banner', '📜'], ['舞獅', 'mou5 si1', 'lion dance', '🦁'], ['煙花', 'jin1 faa1', 'fireworks', '🎆'], ['年桔', 'nin4 gat1', 'mandarin tree', '🍊'],
      ['恭喜發財', 'gung1 hei2 faat3 coi4', 'Happy New Year!', '🎉'], ['燈籠', 'dang1 lung4', 'lantern', '🏮'], ['花市', 'faa1 si5', 'flower market', '💐'], ['拜年', 'baai3 nin4', 'New Year visit', '🙇'], ['爆竹', 'baau3 zuk1', 'firecrackers', '🧨']
    ]),
    topic('zodiac', '十二生肖', 'Chinese zodiac', '🐉', [
      ['鼠', 'syu2', 'rat', '🐭'], ['牛', 'ngau4', 'ox', '🐂'], ['虎', 'fu2', 'tiger', '🐅'], ['兔', 'tou3', 'rabbit', '🐇'], ['龍', 'lung4', 'dragon', '🐉'], ['蛇', 'se4', 'snake', '🐍'],
      ['馬', 'maa5', 'horse', '🐎'], ['羊', 'joeng4', 'goat', '🐐'], ['猴', 'hau4', 'monkey', '🐒'], ['雞', 'gai1', 'rooster', '🐓'], ['狗', 'gau2', 'dog', '🐕'], ['豬', 'zyu1', 'pig', '🐖']
    ]),
    topic('midautumn', '中秋節', 'Mid-Autumn Festival', '🥮', [
      ['月餅', 'jyut6 beng2', 'mooncake', '🥮'], ['燈籠', 'dang1 lung4', 'lantern', '🏮'], ['月亮', 'jyut6 loeng6', 'moon', '🌕'], ['柚子', 'jau2 zi2', 'pomelo', '🍈'], ['兔仔', 'tou3 zai2', 'rabbit', '🐇'],
      ['賞月', 'soeng2 jyut6', 'moon watching', '🎑'], ['楊桃', 'joeng4 tou2', 'starfruit', '⭐'], ['芋頭', 'wu6 tau2', 'taro', '🍠'], ['嫦娥', 'soeng4 ngo4', 'the moon lady', '👸'], ['中秋快樂', 'zung1 cau1 faai3 lok6', 'Happy Mid-Autumn!', '🎉']
    ]),
    topic('dragonboat', '端午節', 'Dragon Boat Festival', '🛶', [
      ['龍舟', 'lung4 zau1', 'dragon boat', '🛶'], ['糉', 'zung2', 'rice dumpling', '🍙'], ['扒龍舟', 'paa4 lung4 zau1', 'race dragon boats', '🚣'], ['鼓', 'gu2', 'drum', '🥁'], ['屈原', 'wat1 jyun4', 'Qu Yuan, the poet', '📜'],
      ['河', 'ho4', 'river', '🏞️'], ['香包', 'hoeng1 baau1', 'scented pouch', '👛'], ['立蛋', 'laap6 daan2', 'standing an egg', '🥚'], ['龍', 'lung4', 'dragon', '🐲']
    ]),
    topic('christmas', '聖誕節', 'Christmas', '🎄', [
      ['聖誕老人', 'sing3 daan3 lou5 jan4', 'Father Christmas', '🎅'], ['聖誕樹', 'sing3 daan3 syu6', 'Christmas tree', '🎄'], ['禮物', 'lai5 mat6', 'present', '🎁'], ['雪人', 'syut3 jan4', 'snowman', '⛄'], ['鈴鐺', 'ling4 dong1', 'bell', '🔔'],
      ['星星', 'sing1 sing1', 'star', '🌟'], ['聖誕襪', 'sing3 daan3 mat6', 'stocking', '🧦'], ['馴鹿', 'seon4 luk2', 'reindeer', '🦌'], ['薑餅人', 'goeng1 beng2 jan4', 'gingerbread man', '🍪'], ['聖誕快樂', 'sing3 daan3 faai3 lok6', 'Merry Christmas!', '🎉']
    ]),
    topic('halloween', '萬聖節', 'Halloween', '🎃', [
      ['南瓜', 'naam4 gwaa1', 'pumpkin', '🎃'], ['鬼', 'gwai2', 'ghost', '👻'], ['巫婆', 'mou4 po4', 'witch', '🧙'], ['蝙蝠', 'pin1 fuk1', 'bat', '🦇'], ['骷髏骨', 'fu1 lou4 gwat1', 'skeleton', '💀'],
      ['糖果', 'tong4 gwo2', 'sweets', '🍬'], ['蜘蛛網', 'zi1 zyu1 mong5', 'spider web', '🕸️'], ['貓頭鷹', 'maau1 tau4 jing1', 'owl', '🦉'], ['扮嘢', 'baan6 je5', 'dress up', '🎭'], ['黑貓', 'hak1 maau1', 'black cat', '🐈‍⬛']
    ]),
    topic('easter', '復活節', 'Easter', '🐣', [
      ['復活蛋', 'fuk6 wut6 daan2', 'Easter egg', '🥚'], ['兔仔', 'tou3 zai2', 'bunny', '🐰'], ['小雞', 'siu2 gai1', 'chick', '🐣'], ['花', 'faa1', 'flowers', '🌷'], ['籃', 'laam2', 'basket', '🧺'],
      ['朱古力蛋', 'zyu1 gu1 lik1 daan2', 'chocolate egg', '🍫'], ['春天', 'ceon1 tin1', 'spring', '🌸'], ['搵蛋', 'wan2 daan2', 'egg hunt', '🔍'], ['蝴蝶', 'wu4 dip2', 'butterfly', '🦋'], ['復活節快樂', 'fuk6 wut6 zit3 faai3 lok6', 'Happy Easter!', '🎉']
    ])
  ]);

  shelf('ideas', '概念', 'Concepts', '🧠', [
    topic('colours', '顏色', 'Colours', '🎨', [
      ['紅色', 'hung4 sik1', 'red', '🔴'], ['橙色', 'caang2 sik1', 'orange', '🟠'], ['黃色', 'wong4 sik1', 'yellow', '🟡'], ['綠色', 'luk6 sik1', 'green', '🟢'], ['藍色', 'laam4 sik1', 'blue', '🔵'],
      ['紫色', 'zi2 sik1', 'purple', '🟣'], ['黑色', 'hak1 sik1', 'black', '⚫'], ['白色', 'baak6 sik1', 'white', '⚪'], ['啡色', 'fe1 sik1', 'brown', '🟤']
    ]),
    topic('shapes', '形狀', 'Shapes', '🔺', [
      ['圓形', 'jyun4 jing4', 'circle', '⭕'], ['正方形', 'zing3 fong1 jing4', 'square', '🟥'], ['三角形', 'saam1 gok3 jing4', 'triangle', '🔺'], ['星形', 'sing1 jing4', 'star', '⭐'],
      ['心形', 'sam1 jing4', 'heart', '❤️'], ['菱形', 'ling4 jing4', 'diamond', '🔷'], ['半圓形', 'bun3 jyun4 jing4', 'semicircle', '🌓'], ['十字形', 'sap6 zi6 jing4', 'cross', '➕']
    ]),
    topic('describing', '形容詞', 'Describing words', '😋', [
      ['甜', 'tim4', 'sweet', '🍬'], ['酸', 'syun1', 'sour', '🍋'], ['辣', 'laat6', 'spicy', '🌶️'], ['鹹', 'haam4', 'salty', '🧂'], ['好味', 'hou2 mei6', 'yummy', '😋'],
      ['香', 'hoeng1', 'smells nice', '🌹'], ['臭', 'cau3', 'smelly', '🦨'], ['硬', 'ngaang6', 'hard', '🪨'], ['軟', 'jyun5', 'soft', '🧸'], ['靚', 'leng3', 'pretty', '💐']
    ]),
    topic('opposites', '反義詞', 'Opposites', '↔️', [
      ['大', 'daai6', 'big', '🐘'], ['細', 'sai3', 'small', '🐭'], ['高', 'gou1', 'tall', '🦒'], ['矮', 'ai2', 'short', '🐧'], ['快', 'faai3', 'fast', '🐆'],
      ['慢', 'maan6', 'slow', '🐌'], ['熱', 'jit6', 'hot', '♨️'], ['凍', 'dung3', 'cold', '🧊'], ['開', 'hoi1', 'open', '🔓'], ['閂', 'saan1', 'closed', '🔒']
    ]),
    topic('positions', '位置', 'Where is it?', '⬆️', [
      ['上面', 'soeng6 min6', 'on top', '⬆️'], ['下面', 'haa6 min6', 'underneath', '⬇️'], ['左邊', 'zo2 bin1', 'left', '⬅️'], ['右邊', 'jau6 bin1', 'right', '➡️'],
      ['入面', 'jap6 min6', 'inside', '📥'], ['出面', 'ceot1 min6', 'outside', '📤'], ['中間', 'zung1 gaan1', 'in the middle', '🎯'], ['隔籬', 'gaak3 lei4', 'next to', '👫']
    ]),
    topic('time', '時間', 'Time', '🕒', [
      ['一點鐘', 'jat1 dim2 zung1', 'one o’clock', '🕐'], ['兩點鐘', 'loeng5 dim2 zung1', 'two o’clock', '🕑'], ['三點鐘', 'saam1 dim2 zung1', 'three o’clock', '🕒'], ['六點鐘', 'luk6 dim2 zung1', 'six o’clock', '🕕'], ['十二點鐘', 'sap6 ji6 dim2 zung1', 'twelve o’clock', '🕛'],
      ['三點半', 'saam1 dim2 bun3', 'half past three', '🕞'], ['朝早', 'ziu1 zou2', 'morning', '🌄'], ['晏晝', 'aan3 zau3', 'afternoon', '🏙️'], ['夜晚', 'je6 maan5', 'night', '🌃']
    ]),
    topic('bignumbers', '大數字', 'Big numbers', '💯', [
      ['十一', 'sap6 jat1', 'eleven', '11'], ['十二', 'sap6 ji6', 'twelve', '12'], ['二十', 'ji6 sap6', 'twenty', '20'], ['三十', 'saam1 sap6', 'thirty', '30'], ['五十', 'ng5 sap6', 'fifty', '50'],
      ['九十九', 'gau2 sap6 gau2', 'ninety-nine', '99'], ['一百', 'jat1 baak3', 'one hundred', '100'], ['一千', 'jat1 cin1', 'one thousand', '1000'], ['一萬', 'jat1 maan6', 'ten thousand', '10000']
    ]),
    topic('classifiers', '量詞', 'Counting words', '🔤', [
      ['一隻狗', 'jat1 zek3 gau2', 'a dog', '🐶'], ['一本書', 'jat1 bun2 syu1', 'a book', '📕'], ['一架車', 'jat1 gaa3 ce1', 'a car', '🚗'], ['一條魚', 'jat1 tiu4 jyu2', 'a fish', '🐟'], ['一張櫈', 'jat1 zoeng1 dang3', 'a chair', '🪑'],
      ['一個蘋果', 'jat1 go3 ping4 gwo2', 'an apple', '🍎'], ['一對鞋', 'jat1 deoi3 haai4', 'a pair of shoes', '👟'], ['一枝筆', 'jat1 zi1 bat1', 'a pen', '✏️'], ['一間屋', 'jat1 gaan1 uk1', 'a house', '🏠'], ['一朵花', 'jat1 do2 faa1', 'a flower', '🌸']
    ])
  ]);
})(window.LB);
