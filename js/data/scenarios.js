/**
 * Toko Pocket — 5 Core Roleplay Scenarios (Lv.1 / Lv.2 / Lv.3 Adaptive)
 * Note: All food & restaurant content strictly avoids beef, using seafood, pork, or chicken only.
 */

export const SCENARIOS = [
  {
    id: 'daily',
    name: '日常聊天',
    enName: 'Daily Small Talk',
    emoji: '☕',
    roleTitle: '咖啡店好友 Maya',
    summary: '聊聊這週近況、下班後放鬆方式與週末計畫。',
    turns: [
      {
        tutor: {
          1: {
            en: 'Hi there! How is your week going so far?',
            zh: '嗨！你這週到目前為止過得怎麼樣？',
          },
          2: {
            en: "Hey! Long time no see. How's your week been treating you lately?",
            zh: '嘿！好久不見，你這週過得還順心嗎？',
          },
          3: {
            en: "Hey, great catching up! Has this week been smooth sailing or pretty hectic for you?",
            zh: '嘿，好開心能聊聊！這週對你來說是順風順水，還是忙得團團轉？',
          },
        },
        hintZh: '回答你這週很忙、很開心或還不錯，並補一句原因。',
        template: 'It has been pretty busy, but I feel good.',
        keywords: ['pretty busy', 'so far', 'work / study'],
        nativeUpgrade: {
          1: 'My week has been busy, but pretty good overall.',
          2: "It's been a bit hectic at work, yet I'm holding up well.",
          3: "Honestly, it's been nonstop since Monday, though I'm finally catching my breath.",
        },
        vocabCard: {
          front: 'How is your week going so far?',
          back: '你這週到目前為止過得怎麼樣？',
          note: 'so far 表示「到目前為止」，常用來開啟自然寒暄。',
        },
      },
      {
        tutor: {
          1: {
            en: 'I see! What do you usually do to relax after work?',
            zh: '原來如此！你下班後通常都做什麼來放鬆？',
          },
          2: {
            en: 'That sounds relatable. How do you usually unwind after a long day?',
            zh: '我完全能體會。你忙碌一天後通常怎麼紓壓？',
          },
          3: {
            en: "I hear you. When you're completely drained after work, what's your go-to way to recharge?",
            zh: '我懂那種感覺。當你下班累翻時，你最常靠什麼方式充電？',
          },
        },
        hintZh: '分享一個你下班或放學後的放鬆習慣（例如看劇、散步、聽音樂）。',
        template: 'I usually listen to music and take a short walk.',
        keywords: ['unwind', 'usually', 'after a long day'],
        nativeUpgrade: {
          1: 'I like to watch a show and drink warm tea.',
          2: 'I usually unwind by listening to podcasts on my walk home.',
          3: 'My go-to way to recharge is putting on lo-fi music and taking a slow stroll.',
        },
        vocabCard: {
          front: 'How do you usually unwind after a long day?',
          back: '你忙碌一天後通常怎麼放鬆？',
          note: 'unwind 比 relax 更有「卸下緊繃感」的自然語氣。',
        },
      },
      {
        tutor: {
          1: {
            en: 'That sounds nice! Do you have any plans for this weekend?',
            zh: '聽起來很棒！你這個週末有什麼計畫嗎？',
          },
          2: {
            en: 'Sounds super cozy! Are you up to anything fun this coming weekend?',
            zh: '聽起來好愜意！這週末有安排什麼好玩的嗎？',
          },
          3: {
            en: "That's a solid routine. Speaking of taking a break, anything exciting on your radar this weekend?",
            zh: '這習慣很讚耶。說到休息，這週末有什麼令人期待的安排嗎？',
          },
        },
        hintZh: '說說週末想做什麼，例如和朋友吃烤雞或海鮮、去咖啡廳、在家補眠。',
        template: 'I plan to meet my friend for roasted chicken and coffee.',
        keywords: ['plan to', 'catch up with', 'this weekend'],
        nativeUpgrade: {
          1: "I'm going to meet a friend for lunch and relax at home.",
          2: "I'm planning to catch up with a friend over some seafood pasta.",
          3: "I might grab lunch with an old friend, and otherwise just play it by ear.",
        },
        vocabCard: {
          front: "I'll just play it by ear this weekend.",
          back: '這週末我打算看情況再決定。',
          note: 'play it by ear 是極高頻地道慣用語，表示「見機行事、隨興安排」。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Have a wonderful weekend! Let us chat again soon.',
            zh: '祝你有個美好的週末！我們很快再聊。',
          },
          2: {
            en: 'Hope you have a refreshing weekend! Talk to you again soon.',
            zh: '希望你有個充飽電的週末！回頭再聊喔。',
          },
          3: {
            en: "Sounds like a well-deserved break. Enjoy every bit of it, and let's catch up next week!",
            zh: '聽起來是你應得的好好休息。盡情享受週末，下週再聊！',
          },
        },
        isClosing: true,
        hintZh: '禮貌道別並祝對方週末愉快。',
        template: 'Thanks! Have a great weekend too.',
        keywords: ['you too', 'catch up soon', 'take care'],
        nativeUpgrade: {
          1: 'Thank you! Have a great weekend too.',
          2: 'Thanks a lot! Hope you have a relaxing weekend as well.',
          3: "Appreciate it! You take it easy too, and I'll catch you next week.",
        },
        vocabCard: {
          front: 'Hope you have a refreshing weekend!',
          back: '祝你有個神清氣爽的週末！',
          note: '用 refreshing 取代萬用的 nice/good，聽起來更真誠有溫度。',
        },
      },
    ],
  },

  {
    id: 'airport',
    name: '機場海關',
    enName: 'Airport Customs',
    emoji: '🛂',
    roleTitle: '海關審查官 Officer Clark',
    summary: '練習入境時回答旅遊目的、停留天數與住宿地點。',
    turns: [
      {
        tutor: {
          1: {
            en: 'Good afternoon. May I see your passport and boarding pass?',
            zh: '午安。請問我可以看您的護照和登機證嗎？',
          },
          2: {
            en: 'Good afternoon. Could you please hand me your passport and arrival form?',
            zh: '午安。請把您的護照與入境卡交給我，好嗎？',
          },
          3: {
            en: 'Welcome in. Go ahead and pass me your passport, and let me know what brings you here today.',
            zh: '歡迎入境。請遞給我您的護照，並告訴我您今天來訪的目的。',
          },
        },
        hintZh: '禮貌遞出護照，並簡單說你是來觀光旅遊的。',
        template: 'Sure, here is my passport. I am here for sightseeing.',
        keywords: ['here you go', 'passport', 'sightseeing / vacation'],
        nativeUpgrade: {
          1: "Here you go. I'm here for a short vacation.",
          2: "Sure, here's my passport. I'm visiting for sightseeing.",
          3: "Here you are. I'm in town for a quick getaway and some sightseeing.",
        },
        vocabCard: {
          front: "Here you go. I'm here for sightseeing.",
          back: '給您。我是來這裡觀光旅遊的。',
          note: '遞交物品給對方時，說 Here you go 或 Here you are 最自然。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Thank you. How long will you be staying in the country?',
            zh: '謝謝。請問您預計在這裡停留多久？',
          },
          2: {
            en: 'Got it. How many days are you planning to stay, and when is your return flight?',
            zh: '了解。您計畫停留幾天，回程班機是什麼時候？',
          },
          3: {
            en: "Sounds fun. What's the length of your stay, and do you already have your return ticket booked?",
            zh: '聽起來不錯。您這次會待多久，回程機票都訂好了嗎？',
          },
        },
        hintZh: '說出停留天數（例如五天或一週），並提到已訂好回程機票。',
        template: 'I will stay for five days. My return flight is on Sunday.',
        keywords: ['for five days', 'return flight', 'booked'],
        nativeUpgrade: {
          1: "I'll be staying for five days, until Sunday.",
          2: "I'm staying for five days, and my return flight is already booked for Sunday.",
          3: "I'm here for just under a week, flying back out this coming Sunday.",
        },
        vocabCard: {
          front: "I'll be staying for five days.",
          back: '我預計停留五天。',
          note: '回答停留時間常用進行式 I am staying / I will be staying for + 時間。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Where will you be staying during your trip?',
            zh: '您在旅途中會住在哪裡？',
          },
          2: {
            en: 'And where are you staying? Do you have anything to declare today?',
            zh: '請問您下榻在哪裡？今天有需要申報的物品嗎？',
          },
          3: {
            en: 'Alright, where are you putting up for the trip, and are you carrying any restricted items or food?',
            zh: '好的，這趟旅程您住在哪間飯店？有攜帶任何管制品或食品嗎？',
          },
        },
        hintZh: '回答你住在市中心飯店，而且沒有需要申報的物品。',
        template: 'I am staying at a hotel downtown. I have nothing to declare.',
        keywords: ['staying at', 'downtown hotel', 'nothing to declare'],
        nativeUpgrade: {
          1: "I'm staying at Sunset Hotel downtown, and I have nothing to declare.",
          2: "I'm booked at a hotel near the city center, with nothing to declare.",
          3: "I'm staying at a boutique hotel downtown, and nope, nothing to declare at all.",
        },
        vocabCard: {
          front: 'I have nothing to declare.',
          back: '我沒有任何需要申報的物品。',
          note: '過海關必備黃金句，簡短俐落又準確。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Everything looks good. Here is your passport. Enjoy your stay!',
            zh: '一切都沒問題。這是您的護照，祝您旅途愉快！',
          },
          2: {
            en: 'All set! Here is your passport back. Have a wonderful time exploring the city.',
            zh: '都辦妥了！護照還給您，祝您探索這座城市玩得開心。',
          },
          3: {
            en: "You're all cleared. Welcome aboard, and hope you make the most of your trip!",
            zh: '您已完成通關。歡迎來到這裡，祝您盡興享受這趟旅程！',
          },
        },
        isClosing: true,
        hintZh: '向海關人員道謝並祝對方工作順利。',
        template: 'Thank you very much! Have a nice day.',
        keywords: ['thank you', 'appreciate it', 'have a great day'],
        nativeUpgrade: {
          1: 'Thank you so much! Have a nice day.',
          2: 'Thanks a lot, officer! Have a great shift.',
          3: 'Really appreciate it! Hope the rest of your day goes smoothly.',
        },
        vocabCard: {
          front: 'Thank you so much! Have a great day.',
          back: '非常感謝您！祝您有美好的一天。',
          note: '通關後簡短致謝展現良好旅遊禮儀。',
        },
      },
    ],
  },

  {
    id: 'hotel',
    name: '飯店入住',
    enName: 'Hotel Check-in',
    emoji: '🏨',
    roleTitle: '飯店櫃檯人員 Elena',
    summary: '辦理入住、確認早餐時間，以及禮貌詢問延後退房。',
    turns: [
      {
        tutor: {
          1: {
            en: 'Welcome to Harbor Hotel! How may I help you today?',
            zh: '歡迎來到海港飯店！請問今天有什麼我可以幫忙的？',
          },
          2: {
            en: 'Good evening and welcome to Harbor Hotel. Are you checking in with us today?',
            zh: '晚安，歡迎來到海港飯店。您今天是要辦理入住嗎？',
          },
          3: {
            en: 'Good evening! Welcome to Harbor Hotel. Checking in tonight, or can I assist you with something else?',
            zh: '晚安！歡迎蒞臨海港飯店。今晚要辦理入住，還是有其他需要協助的地方？',
          },
        },
        hintZh: '說明你有預約訂房，今天要辦理入住，並報上名字。',
        template: 'Hi, I have a reservation under Alex Chen. I would like to check in.',
        keywords: ['reservation under', 'check in', 'two nights'],
        nativeUpgrade: {
          1: "Hi, I'd like to check in. I have a reservation under my name.",
          2: "Good evening! I'm checking in—I have a reservation under Alex Chen.",
          3: "Hi there, I've got a reservation under Alex Chen and I'm ready to check in.",
        },
        vocabCard: {
          front: 'I have a reservation under my name.',
          back: '我有以我的名字預訂房間。',
          note: '預約名字前固定搭配介系詞 under，非常實用。',
        },
      },
      {
        tutor: {
          1: {
            en: 'I found your booking for two nights. Would you like a quiet room?',
            zh: '我查到您兩晚的預訂了。您需要一間安靜的房間嗎？',
          },
          2: {
            en: "I see your reservation for a queen room. Do you prefer a higher floor away from the elevator?",
            zh: '我看到您訂了標準雙人房。您會偏好遠離電梯的高樓層嗎？',
          },
          3: {
            en: "Got your booking right here. Before I cut your key cards, any room preferences we can accommodate?",
            zh: '您的訂房資料在這裡了。在製作房卡前，對房型或樓層有任何偏好我們能安排的嗎？',
          },
        },
        hintZh: '表達你想要安靜一點或高樓層的房間，並禮貌道謝。',
        template: 'Yes, please. A quiet room on a higher floor would be great.',
        keywords: ['quiet room', 'higher floor', 'if possible'],
        nativeUpgrade: {
          1: 'Yes, a quiet room on a high floor would be great, please.',
          2: 'If possible, I would love a quiet room away from the elevator.',
          3: "A higher floor away from the elevator would be ideal, if you've got one available.",
        },
        vocabCard: {
          front: 'A quiet room on a higher floor would be great.',
          back: '如果有高樓層安靜的房間就太好了。',
          note: '... would be great 是提出偏好時最柔和禮貌的說法。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Here is your key card for room 804. Do you have any questions?',
            zh: '這是您 804 房的房卡。請問還有什麼問題嗎？',
          },
          2: {
            en: "You're all set in room 804. Breakfast is included—is there anything else you'd like to ask?",
            zh: '您已安排在 804 房，且含早餐。還有其他想詢問的嗎？',
          },
          3: {
            en: "Here are your keys to room 804, right by the garden view. Anything else I can clarify before you head up?",
            zh: '這是 804 房的房卡，面向花園景觀。在您上樓前還有什麼需要我說明的嗎？',
          },
        },
        hintZh: '詢問早餐幾點供應，或退房時間是否可以稍微延後。',
        template: 'What time is breakfast, and could I ask for a late check-out?',
        keywords: ['what time is breakfast', 'check-out time', 'late check-out'],
        nativeUpgrade: {
          1: 'What time is breakfast served, and what time is check-out?',
          2: 'Could you tell me the breakfast hours, and is late check-out possible?',
          3: "Quick question—when does breakfast wrap up, and could I possibly arrange a noon check-out?",
        },
        vocabCard: {
          front: 'What time is breakfast served?',
          back: '請問早餐幾點開始供應？',
          note: 'be served 表示「供應餐點」，飯店和餐廳都適用。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Breakfast is from 7 to 10 AM, and noon check-out is no problem. Enjoy your stay!',
            zh: '早餐是早上七點到十點，中午十二點退房沒問題。祝您住宿愉快！',
          },
          2: {
            en: 'Breakfast runs from 7 to 10, and I noted a complimentary noon check-out for you. Have a restful stay!',
            zh: '早餐從七點供應到十點，我也為您備註了免費中午十二點退房。祝您住得舒適！',
          },
          3: {
            en: "Breakfast goes until ten, and I've gone ahead and extended your check-out to noon on the house. Enjoy!",
            zh: '早餐供應到十點，我也直接幫您免費延後到中午退房。祝您入住愉快！',
          },
        },
        isClosing: true,
        hintZh: '感謝櫃檯人員的貼心安排。',
        template: 'That is very helpful. Thank you so much!',
        keywords: ['very helpful', 'appreciate', 'thank you'],
        nativeUpgrade: {
          1: 'That is so helpful. Thank you very much!',
          2: 'Awesome, I really appreciate your help. Have a great evening!',
          3: "You've been super helpful—thanks a ton, and have a lovely evening!",
        },
        vocabCard: {
          front: 'I really appreciate your help.',
          back: '我非常感謝你的幫忙。',
          note: '比單說 Thank you 更有溫度與禮貌。',
        },
      },
    ],
  },

  {
    id: 'restaurant',
    name: '餐廳點餐',
    enName: 'Restaurant Ordering',
    emoji: '🍽️',
    roleTitle: '主廚餐酒館服務生 Leo',
    summary: '練習點選海鮮、豬肉或雞肉主餐、客製飲食需求與結帳。',
    turns: [
      {
        tutor: {
          1: {
            en: 'Welcome! Today we have grilled salmon and roast chicken. Ready to order?',
            zh: '歡迎光臨！今天我們有烤鮭魚和香烤雞腿排。準備好點餐了嗎？',
          },
          2: {
            en: "Welcome in! Our specials tonight are pan-seared salmon, garlic shrimp pasta, and braised pork. Ready to order?",
            zh: '歡迎光臨！今晚特餐有香煎鮭魚、蒜香鮮蝦義大利麵和慢燉豬肉。請問準備好點餐了嗎？',
          },
          3: {
            en: "Evening! Tonight's highlights are herb-crusted sea bass, crispy pork belly ramen, and lemon roast chicken. What catches your eye?",
            zh: '晚安！今晚招牌有香草烤鱸魚、脆皮豬五花拉麵和檸檬烤雞。哪一道吸引您呢？',
          },
        },
        hintZh: '點一道海鮮、豬肉或雞肉料理（例如烤鮭魚、蒜香蝦麵或烤雞），用 I would like 開頭。',
        template: 'Yes, I would like the grilled salmon, please.',
        keywords: ["I'd like", 'grilled salmon / roast chicken / pork ramen', 'please'],
        nativeUpgrade: {
          1: "Yes, I'd like the grilled salmon, please.",
          2: "I'll have the garlic shrimp pasta and a cup of clam chowder, please.",
          3: "I think I'll go with the herb-crusted sea bass—it sounds amazing.",
        },
        vocabCard: {
          front: "I'll go with the grilled salmon, please.",
          back: '我決定點烤鮭魚，謝謝。',
          note: "I'll go with... 是歐美餐廳超自然常用的點餐說法。",
        },
      },
      {
        tutor: {
          1: {
            en: 'Great choice! Would you like rice or salad on the side?',
            zh: '很棒的選擇！請問配餐您想要白飯還是沙拉？',
          },
          2: {
            en: 'Awesome choice! That comes with your pick of steamed veggies, roasted potatoes, or a fresh green salad.',
            zh: '超棒的選擇！這道餐附清蒸蔬菜、烤馬鈴薯或新鮮沙拉，您想選哪一樣？',
          },
          3: {
            en: 'Excellent pick! It pairs nicely with garlic mashed potatoes or seasonal greens—and any allergies I should note?',
            zh: '絕佳選擇！它很適合搭配蒜香馬鈴薯泥或時令蔬菜——請問有需要留意的過敏食材嗎？',
          },
        },
        hintZh: '選擇配餐（沙拉或清蒸蔬菜），也可補充醬料分開放或少鹽。',
        template: 'I would like the fresh salad with dressing on the side.',
        keywords: ['salad / veggies', 'on the side', 'no allergies'],
        nativeUpgrade: {
          1: "I'd like the salad, please, with dressing on the side.",
          2: "Could I get the steamed veggies instead? And no allergies, thank you.",
          3: "I'll take the seasonal greens, light on the dressing if possible—no allergies to worry about.",
        },
        vocabCard: {
          front: 'Could I have the dressing on the side?',
          back: '請問沙拉醬可以分開放嗎？',
          note: 'on the side 表示「配料或醬汁另外放小碟」。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Sure thing! Can I get you anything to drink, like iced tea or sparkling water?',
            zh: '沒問題！請問需要來點飲料嗎，例如冰茶或氣泡水？',
          },
          2: {
            en: 'Got it! Would you care for something to drink—maybe iced lemon tea or hot oolong?',
            zh: '收到！想點杯飲料嗎——比如檸檬冰茶或熱烏龍茶？',
          },
          3: {
            en: "Noted! While the kitchen fires up your dish, can I start you off with sparkling water or house-made iced tea?",
            zh: '記下了！在廚房準備餐點的同時，先來杯氣泡水或特調冰茶嗎？',
          },
        },
        hintZh: '點一杯飲料，並說去冰（no ice）或少冰（less ice）。',
        template: 'Can I have an iced tea with less ice, please?',
        keywords: ['iced tea / water', 'less ice / no ice', 'please'],
        nativeUpgrade: {
          1: 'Just iced tea with less ice, please.',
          2: "I'll have a glass of iced lemon tea with no ice, please.",
          3: 'A house-made iced tea, easy on the ice, would hit the spot.',
        },
        vocabCard: {
          front: 'Could I get an iced tea, easy on the ice?',
          back: '可以給我一杯少冰的冰茶嗎？',
          note: 'easy on the + 東西（ice/salt/sugar）是超道地的「少一點」說法。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Everything will be out in ten minutes. Enjoy your meal!',
            zh: '您的餐點大約十分鐘後就會送上。祝您用餐愉快！',
          },
          2: {
            en: "Perfect! I'll put your order right in, and your food will be out shortly.",
            zh: '太好了！我馬上幫您送單，餐點很快就會上桌。',
          },
          3: {
            en: "All set! I'll get that started with the kitchen right away—just flag me down if you need anything else.",
            zh: '都點好了！我立刻請廚房製作，若還有任何需要隨時招呼我一聲。',
          },
        },
        isClosing: true,
        hintZh: '向服務生道謝，並可補充稍後刷卡結帳或期待餐點。',
        template: 'Thank you! Looking forward to the food.',
        keywords: ['thank you', 'sounds great', 'looking forward to'],
        nativeUpgrade: {
          1: 'Thank you so much! Everything sounds delicious.',
          2: "Thanks a lot! I'm really looking forward to the meal.",
          3: "Awesome, appreciate it! Can't wait to dig in.",
        },
        vocabCard: {
          front: "I'm really looking forward to the meal.",
          back: '我非常期待這頓餐點。',
          note: 'look forward to 後面接名詞或 V-ing。',
        },
      },
    ],
  },

  {
    id: 'shopping',
    name: '購物退稅',
    enName: 'Shopping & Tax Refund',
    emoji: '🛍️',
    roleTitle: '選物店店員 Sophie',
    summary: '詢問尺寸顏色、確認免稅門檻與辦理現場退稅流程。',
    turns: [
      {
        tutor: {
          1: {
            en: 'Hi! Let me know if you need another size or color.',
            zh: '嗨！如果您需要其他尺寸或顏色，隨時告訴我。',
          },
          2: {
            en: 'Welcome! Are you looking for a different size in that jacket, or just browsing?',
            zh: '歡迎！您想找那件外套的其他尺寸，還是先隨意看看呢？',
          },
          3: {
            en: "Hey there! That jacket looks great—want me to check if we've got your size in the back?",
            zh: '嗨！這件外套很有型耶——需要我幫您去倉庫找找您的尺寸嗎？',
          },
        },
        hintZh: '詢問這件外套有沒有中號（medium）或其他顏色可以試穿。',
        template: 'Do you have this jacket in medium? Can I try it on?',
        keywords: ['in medium', 'try it on', 'fitting room'],
        nativeUpgrade: {
          1: 'Do you have this in a medium? Could I try it on?',
          2: "Hi! Do you happen to have this jacket in medium, and where's the fitting room?",
          3: "Actually, yes—could you see if there's a medium in navy so I can try it on?",
        },
        vocabCard: {
          front: 'Do you have this in a medium?',
          back: '請問這件有 M 號嗎？',
          note: '詢問尺寸與顏色一律用介系詞 in（in medium / in black）。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Yes, we have medium! How does it fit?',
            zh: '有的，我們有 M 號！穿起來合身嗎？',
          },
          2: {
            en: 'Here is the medium! How is the fit—would you like to take it today?',
            zh: '這是 M 號！版型合身嗎？今天想帶走它嗎？',
          },
          3: {
            en: "That fits you like a glove! Thinking of taking it home, or still on the fence?",
            zh: '這件穿在您身上超合身！打算帶回家，還是還在猶豫呢？',
          },
        },
        hintZh: '說這件很合身、決定要買，並詢問這間店有沒有提供退稅（tax refund）。',
        template: 'It fits great! I will take it. Do you offer tax refund?',
        keywords: ['fits great', "I'll take it", 'tax refund'],
        nativeUpgrade: {
          1: "It fits well! I'll take it. Do you offer a tax refund?",
          2: "It fits nicely, so I'll take it. Is this purchase eligible for tax-free shopping?",
          3: "Love the fit—I'll definitely grab it. By the way, do you handle tax refunds here?",
        },
        vocabCard: {
          front: 'Is this purchase eligible for a tax refund?',
          back: '這筆消費符合退稅資格嗎？',
          note: '購物時除了 tax refund，也常聽到 tax-free shopping。',
        },
      },
      {
        tutor: {
          1: {
            en: 'Yes, we do! Please show me your passport for the tax-free form.',
            zh: '有的！請出示您的護照，我幫您辦理免稅單。',
          },
          2: {
            en: 'Yes! Since your total is over the minimum, I just need your passport to process the tax refund.',
            zh: '可以喔！因為您的總金額超過門檻，我只需要看您的護照就能辦理退稅。',
          },
          3: {
            en: "You bet—you've met the threshold. Just hand me your passport and let me know if you're paying by card or cash.",
            zh: '當然可以，您已經達到門檻了。請給我您的護照，並告訴我您要刷卡還是付現。',
          },
        },
        hintZh: '遞出護照並說你要用信用卡付款。',
        template: 'Here is my passport. Can I pay by credit card?',
        keywords: ['here is my passport', 'pay by credit card', 'receipt'],
        nativeUpgrade: {
          1: 'Here is my passport. I would like to pay by credit card.',
          2: "Here you go! I'll pay by credit card—do I need to keep the receipt for the airport?",
          3: "Here's my passport, and I'll put it on my card. Should I present this form at airport customs?",
        },
        vocabCard: {
          front: 'Can I pay by credit card?',
          back: '請問我可以刷信用卡嗎？',
          note: '付款方式搭配介系詞 by（by credit card）或 in（in cash）。',
        },
      },
      {
        tutor: {
          1: {
            en: 'All done! Keep the receipt with your passport. Thank you for shopping with us!',
            zh: '辦好了！請將收據與護照一起保管。感謝您的惠顧！',
          },
          2: {
            en: "You're all set! Just show this tax-free receipt at the airport counter. Enjoy your new jacket!",
            zh: '完成了！只要在機場退稅櫃檯出示這張單據即可。希望您喜歡新外套！',
          },
          3: {
            en: "Everything's wrapped up! Hang on to that slip for the airport kiosk, and enjoy wearing the new piece!",
            zh: '全部處理好了！那張單子記得留給機場退稅機台，祝您穿得開心！',
          },
        },
        isClosing: true,
        hintZh: '向店員道謝並告別。',
        template: 'Thank you so much for your help! Have a nice day.',
        keywords: ['thank you', 'appreciate', 'have a great day'],
        nativeUpgrade: {
          1: 'Thank you so much! Have a great day.',
          2: 'Thanks for walking me through the tax refund! Have a lovely day.',
          3: 'Thanks a million for your patience—have an awesome rest of your day!',
        },
        vocabCard: {
          front: 'Keep the receipt with your passport.',
          back: '請將收據與護照一起收好。',
          note: '出國退稅時店員高機率會說這句提醒。',
        },
      },
    ],
  },
];

export function getScenarioById(id) {
  return SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
}
