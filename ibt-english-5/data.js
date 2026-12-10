/* محتوى منصة اللغة الإنجليزية — الصفوف ١ إلى ٦ (خطة مقترحة قابلة للتعديل من لوحة المعلمة) */
window.SUBJECT = {
  key: 'english', name: 'اللغة الإنجليزية', title: 'منصة اللغة الإنجليزية', icon: '🔤',
  tagline: 'Let’s learn English with fun! — نتعلم الإنجليزية بمتعة',
  symbols: ['A', 'B', 'C', 'a', 'b', 'c', 'Hi', 'ABC', '★', 'Z', 'Q', 'E'],
  colors: [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xa855f7, 0xf97316],
  certColor: '#b91c1c', skyColor: 0xaee0ff, groundColor: 0x9ad97a,
  arrangeTitle: 'Put the words in order — رتّبي الكلمات',
  ticker: ['Practice English every day! 🌟', 'تعلّمي ٣ كلمات إنجليزية جديدة كل يوم', 'اجمعي ٥٠ نقطة واحصلي على شهادة التميّز', 'Good job! Keep going!'],
  special: {
    title: 'Alphabet Stories — قصص الحروف', icon: '🔠', one: 'Letter', grades: [1, 2, 3],
    desc: 'قصة قصيرة جداً لكل حرف إنجليزي بالصوت — A to Z',
    items: [
      { t: 'A a', w: 'Apple', e: '🍎', s: ['A is for apple.', 'I eat a red apple.'] }, { t: 'B b', w: 'Ball', e: '⚽', s: ['B is for ball.', 'I play with my ball.'] },
      { t: 'C c', w: 'Cat', e: '🐱', s: ['C is for cat.', 'The cat says meow.'] }, { t: 'D d', w: 'Dog', e: '🐶', s: ['D is for dog.', 'The dog can run.'] },
      { t: 'E e', w: 'Egg', e: '🥚', s: ['E is for egg.', 'The hen has an egg.'] }, { t: 'F f', w: 'Fish', e: '🐟', s: ['F is for fish.', 'The fish can swim.'] },
      { t: 'G g', w: 'Girl', e: '👧', s: ['G is for girl.', 'The girl is happy.'] }, { t: 'H h', w: 'Hat', e: '👒', s: ['H is for hat.', 'I have a pink hat.'] },
      { t: 'I i', w: 'Ice cream', e: '🍦', s: ['I is for ice cream.', 'The ice cream is cold.'] }, { t: 'J j', w: 'Juice', e: '🧃', s: ['J is for juice.', 'I drink orange juice.'] },
      { t: 'K k', w: 'Kite', e: '🪁', s: ['K is for kite.', 'My kite is in the sky.'] }, { t: 'L l', w: 'Lion', e: '🦁', s: ['L is for lion.', 'The lion is big.'] },
      { t: 'M m', w: 'Moon', e: '🌙', s: ['M is for moon.', 'I see the moon at night.'] }, { t: 'N n', w: 'Nest', e: '🪺', s: ['N is for nest.', 'The bird is in the nest.'] },
      { t: 'O o', w: 'Orange', e: '🍊', s: ['O is for orange.', 'The orange is sweet.'] }, { t: 'P p', w: 'Pen', e: '🖊️', s: ['P is for pen.', 'I write with a pen.'] },
      { t: 'Q q', w: 'Queen', e: '👑', s: ['Q is for queen.', 'The queen has a crown.'] }, { t: 'R r', w: 'Rabbit', e: '🐰', s: ['R is for rabbit.', 'The rabbit can jump.'] },
      { t: 'S s', w: 'Sun', e: '☀️', s: ['S is for sun.', 'The sun is hot.'] }, { t: 'T t', w: 'Tree', e: '🌳', s: ['T is for tree.', 'The tree is green.'] },
      { t: 'U u', w: 'Umbrella', e: '☂️', s: ['U is for umbrella.', 'I use my umbrella in the rain.'] }, { t: 'V v', w: 'Van', e: '🚐', s: ['V is for van.', 'The van is blue.'] },
      { t: 'W w', w: 'Water', e: '💧', s: ['W is for water.', 'I drink water every day.'] }, { t: 'X x', w: 'Box', e: '📦', s: ['X is in box.', 'My toys are in the box.'] },
      { t: 'Y y', w: 'Yo-yo', e: '🪀', s: ['Y is for yo-yo.', 'I play with my yo-yo.'] }, { t: 'Z z', w: 'Zebra', e: '🦓', s: ['Z is for zebra.', 'The zebra has stripes.'] }
    ]
  },
  grades: {
    1: {
      plan: [['Hello! Greetings', 'التحية والتعارف'], ['Letters A–F', 'أصوات الحروف'], ['Letters G–L', 'أصوات الحروف'], ['Colours', 'أسماء الألوان'], ['Numbers 1–10', 'العد بالإنجليزية'], ['My School things', 'أدوات المدرسة'], ['Animals', 'أسماء الحيوانات']],
      plan2: [['Letters M–R', 'أصوات الحروف'], ['Letters S–Z', 'أصوات الحروف'], ['My Family', 'أفراد الأسرة'], ['My Body', 'أجزاء الجسم'], ['Fruits', 'أسماء الفواكه'], ['Shapes', 'الأشكال'], ['Toys', 'الألعاب']],
      stories: [
        { title: 'Hello, Sara!', lesson: 'Greetings', scenes: [['👧', 'Hello! My name is Sara.'], ['👦', 'Hi Sara! I am Ali.'], ['🤝', 'Nice to meet you!'], ['👋', 'Goodbye! See you tomorrow.']] },
        { title: 'Colours of the rainbow', lesson: 'Colours', scenes: [['🔴', 'Red like an apple.'], ['🟡', 'Yellow like the sun.'], ['🟢', 'Green like a tree.'], ['🌈', 'I love colours!']] }
      ],
      questions: [['🍎 This is an ...', ['apple', 'cat', 'pen'], 0], ['What colour is the sun? ☀️', ['yellow', 'blue', 'black'], 0], ['1 + 1 = ?', ['two', 'one', 'three'], 0], ['🐱 This is a ...', ['cat', 'dog', 'fish'], 0], ['Which letter comes after A?', ['B', 'C', 'D'], 0], ['Hello! — ...', ['Hi!', 'Red', 'Five'], 0], ['🖊️ This is a ...', ['pen', 'book', 'bag'], 0], ['How many? ⭐⭐⭐', ['three', 'two', 'four'], 0]],
      sheets: {
        fill: [['🐶 This is a ...', ['dog', 'cat', 'egg'], 0], ['🌳 The tree is ...', ['green', 'red', 'pink'], 0], ['A, B, C, ...', ['D', 'F', 'Z'], 0], ['🎒 This is my ...', ['bag', 'sun', 'moon'], 0]],
        match: [['🍎', 'apple'], ['🐱', 'cat'], ['🐟', 'fish'], ['☀️', 'sun']],
        classify: { bins: ['Colours — ألوان', 'Animals — حيوانات'], items: [['red', 0], ['blue', 0], ['green', 0], ['cat', 1], ['dog', 1], ['lion', 1]] }
      },
      arrange: [['My', 'name', 'is', 'Sara'], ['I', 'like', 'cats'], ['The', 'sun', 'is', 'yellow']],
      listen: ['apple', 'cat', 'red', 'hello']
    },
    2: {
      plan: [['Back to school', 'التحية وأدوات المدرسة'], ['My classroom', 'This is / That is'], ['Numbers 11–20', 'العد'], ['My family', 'He is / She is'], ['Food I like', 'I like / I don’t like'], ['Days of the week', 'أيام الأسبوع'], ['Weather', 'It’s sunny / rainy']],
      plan2: [['My house', 'غرف البيت'], ['Clothes', 'الملابس'], ['Animals at the zoo', 'وصف الحيوانات'], ['I can…', 'القدرات'], ['Places in town', 'الأماكن'], ['Jobs', 'المهن'], ['Short vowels', 'قراءة كلمات قصيرة']],
      stories: [
        { title: 'Lunch time', lesson: 'I like…', scenes: [['🥪', 'It is lunch time.'], ['🍌', 'I like bananas.'], ['🥦', 'Do you like broccoli? Yes, I do!'], ['😋', 'Healthy food is yummy!']] },
        { title: 'Sunny or rainy?', lesson: 'Weather', scenes: [['☀️', 'Today it is sunny.'], ['🌧️', 'Oh no! It is rainy now.'], ['☂️', 'I take my umbrella.'], ['🌈', 'Look! A rainbow!']] }
      ],
      questions: [['She is my ... 👩', ['mother', 'father', 'brother'], 0], ['☀️ It’s ...', ['sunny', 'rainy', 'snowy'], 0], ['The day after Sunday:', ['Monday', 'Friday', 'Tuesday'], 0], ['ten + two =', ['twelve', 'eleven', 'twenty'], 0], ['I ... bananas.', ['like', 'likes', 'liking'], 0], ['🍌 This is a ...', ['banana', 'carrot', 'grape'], 0], ['He is my ... 👨', ['father', 'sister', 'mother'], 0], ['🌧️ It’s ...', ['rainy', 'sunny', 'hot'], 0]],
      sheets: {
        fill: [['This ... my book.', ['is', 'am', 'are'], 0], ['I ... a student.', ['am', 'is', 'are'], 0], ['🐘 The elephant is ...', ['big', 'small', 'blue'], 0], ['Friday, Saturday, ...', ['Sunday', 'Monday', 'Thursday'], 0]],
        match: [['mother', '👩'], ['father', '👨'], ['baby', '👶'], ['grandma', '👵']],
        classify: { bins: ['Food — طعام', 'Weather — طقس'], items: [['bread', 0], ['rice', 0], ['milk', 0], ['sunny', 1], ['rainy', 1], ['windy', 1]] }
      },
      arrange: [['I', 'like', 'bananas'], ['It', 'is', 'sunny', 'today'], ['She', 'is', 'my', 'sister']],
      listen: ['mother', 'sunny', 'Monday', 'banana']
    },
    3: {
      plan: [['All about me', 'التعريف بالنفس'], ['My daily routine', 'Present simple'], ['Telling the time', 'What time is it?'], ['Hobbies', 'I like + ing'], ['Animals and habitats', 'can / can’t'], ['In the city', 'There is / There are'], ['Healthy habits', 'should']],
      plan2: [['Seasons', 'الفصول'], ['Shopping', 'How much?'], ['Sports', 'الرياضات'], ['Prepositions', 'in / on / under'], ['Past simple: was / were', 'الماضي البسيط'], ['Plurals', 'الجمع'], ['Reading short stories', 'القراءة']],
      stories: [
        { title: 'Noura’s morning', lesson: 'Daily routine', scenes: [['⏰', 'Noura wakes up at six o’clock.'], ['🪥', 'She brushes her teeth.'], ['🥣', 'She eats breakfast with her family.'], ['🚌', 'Then she goes to school.']] },
        { title: 'The clever monkey', lesson: 'can / can’t', scenes: [['🐒', 'The monkey can climb trees.'], ['🐟', 'The fish can swim but can’t climb.'], ['🐦', 'The bird can fly.'], ['😊', 'Every animal can do something special!']] }
      ],
      questions: [['She ... to school every day.', ['goes', 'go', 'going'], 0], ['A fish can ...', ['swim', 'fly', 'climb'], 0], ['🕒 It’s ... o’clock.', ['three', 'five', 'nine'], 0], ['There ... two cats.', ['are', 'is', 'am'], 0], ['I like ... football.', ['playing', 'play', 'plays'], 0], ['You ... eat vegetables.', ['should', 'shouldn’t', 'can’t'], 0], ['The book is ... the table.', ['on', 'at', 'to'], 0], ['Plural of “box”:', ['boxes', 'boxs', 'box'], 0]],
      sheets: {
        fill: [['He ... football.', ['plays', 'play', 'playing'], 0], ['A bird can ...', ['fly', 'swim', 'read'], 0], ['There ... a park.', ['is', 'are', 'am'], 0], ['I wake up ... 6 o’clock.', ['at', 'on', 'in'], 0]],
        match: [['wake up', '⏰'], ['brush teeth', '🪥'], ['eat breakfast', '🥣'], ['go to school', '🚌']],
        classify: { bins: ['can fly', 'can’t fly'], items: [['bird', 0], ['bee', 0], ['butterfly', 0], ['cat', 1], ['fish', 1], ['camel', 1]] }
      },
      arrange: [['She', 'goes', 'to', 'school'], ['A', 'monkey', 'can', 'climb'], ['There', 'are', 'three', 'books']],
      listen: ['breakfast', 'monkey', 'o’clock', 'football']
    },
    4: {
      plan: [['Welcome back!', 'Review of basics'], ['Personal information', 'Questions: Where / How old'], ['Present continuous', 'What are you doing?'], ['Countable & uncountable', 'some / any'], ['Comparatives', 'bigger than'], ['Places & directions', 'Turn left / right'], ['Free time', 'Adverbs of frequency']],
      plan2: [['Past simple: regular verbs', 'played / watched'], ['Past simple: irregular verbs', 'went / ate'], ['Superlatives', 'the biggest'], ['Future: going to', 'الخطط المستقبلية'], ['Saudi culture', 'Our country'], ['Reading comprehension', 'الفهم القرائي'], ['Writing a paragraph', 'الكتابة']],
      stories: [
        { title: 'At the park', lesson: 'Present continuous', scenes: [['🌳', 'We are at the park now.'], ['🚲', 'Mona is riding her bike.'], ['⚽', 'The boys are playing football.'], ['🧺', 'Mum is reading a book.']] },
        { title: 'Big and bigger', lesson: 'Comparatives', scenes: [['🐭', 'The mouse is small.'], ['🐱', 'The cat is bigger than the mouse.'], ['🐘', 'The elephant is bigger than the cat.'], ['🏆', 'The elephant is the biggest!']] }
      ],
      questions: [['She ... reading now.', ['is', 'are', 'am'], 0], ['An elephant is ... than a cat.', ['bigger', 'big', 'biggest'], 0], ['I ... go to school on Friday.', ['never', 'always', 'every'], 0], ['Is there ... milk?', ['any', 'a', 'many'], 0], ['Past of “play”:', ['played', 'plaied', 'playing'], 0], ['Past of “go”:', ['went', 'goed', 'gone'], 0], ['Where ... you from?', ['are', 'is', 'am'], 0], ['The ... animal is the whale.', ['biggest', 'bigger', 'big'], 0]],
      sheets: {
        fill: [['They ... playing now.', ['are', 'is', 'am'], 0], ['A car is ... than a bike.', ['faster', 'fast', 'fastest'], 0], ['Yesterday I ... TV.', ['watched', 'watch', 'watching'], 0], ['Turn ... at the mosque.', ['left', 'big', 'happy'], 0]],
        match: [['go', 'went'], ['eat', 'ate'], ['see', 'saw'], ['have', 'had']],
        classify: { bins: ['Countable', 'Uncountable'], items: [['apple', 0], ['book', 0], ['chair', 0], ['water', 1], ['rice', 1], ['milk', 1]] }
      },
      arrange: [['She', 'is', 'riding', 'a', 'bike'], ['A', 'lion', 'is', 'stronger', 'than', 'a', 'cat'], ['I', 'always', 'do', 'my', 'homework']],
      listen: []
    },
    5: {
      plan: [['Getting to know you', 'Present simple & questions'], ['Jobs & workplaces', 'What does he do?'], ['Past simple review', 'Yesterday / last week'], ['Travel & holidays', 'Past events'], ['Food & recipes', 'Imperatives'], ['Health', 'should / shouldn’t'], ['Technology', 'Present perfect (intro)']],
      plan2: [['Future: will', 'Predictions'], ['Nature & environment', 'Recycling'], ['Famous places in Saudi Arabia', 'Describing places'], ['Sports & competitions', 'Superlatives'], ['Making plans', 'going to / will'], ['Reading stories', 'Comprehension'], ['Writing an email', 'Informal writing']],
      stories: [
        { title: 'A trip to AlUla', lesson: 'Past simple', scenes: [['🚗', 'Last weekend we travelled to AlUla.'], ['🏜️', 'We saw amazing rocks.'], ['📸', 'I took many photos.'], ['😍', 'It was a wonderful trip!']] },
        { title: 'Save the planet', lesson: 'should', scenes: [['🌍', 'Our planet needs help.'], ['♻️', 'We should recycle bottles.'], ['💧', 'We shouldn’t waste water.'], ['🌱', 'Let’s plant more trees!']] }
      ],
      questions: [['A doctor works in a ...', ['hospital', 'school', 'farm'], 0], ['Last week we ... to Riyadh.', ['travelled', 'travel', 'travels'], 0], ['You ... drink a lot of water.', ['should', 'shouldn’t', 'don’t'], 0], ['I think it ... rain tomorrow.', ['will', 'was', 'is'], 0], ['We should ... plastic.', ['recycle', 'throw', 'burn'], 0], ['She has ... finished her homework.', ['already', 'yesterday', 'ago'], 0], ['A pilot flies a ...', ['plane', 'car', 'boat'], 0], ['Mix the flour ... the eggs.', ['with', 'on', 'at'], 0]],
      sheets: {
        fill: [['A teacher works in a ...', ['school', 'bank', 'hospital'], 0], ['We ... a great time yesterday.', ['had', 'have', 'has'], 0], ['You shouldn’t eat too much ...', ['sugar', 'fruit', 'salad'], 0], ['In 2030 cars ... fly!', ['will', 'did', 'were'], 0]],
        match: [['doctor', 'hospital'], ['pilot', 'airport'], ['chef', 'kitchen'], ['farmer', 'farm']],
        classify: { bins: ['Healthy', 'Unhealthy'], items: [['salad', 0], ['fruit', 0], ['water', 0], ['chips', 1], ['candy', 1], ['soda', 1]] }
      },
      arrange: [['We', 'should', 'recycle', 'plastic'], ['Last', 'year', 'I', 'visited', 'Jeddah'], ['It', 'will', 'be', 'sunny', 'tomorrow']],
      listen: []
    },
    6: {
      plan: [['Review & introductions', 'Tenses review'], ['Describing people', 'Adjectives order'], ['Present perfect', 'have / has + p.p.'], ['Past continuous', 'was / were + ing'], ['Modal verbs', 'must / have to'], ['Inventions', 'Passive (intro)'], ['Projects', 'Presenting ideas']],
      plan2: [['First conditional', 'If + present, will'], ['Reported requests', 'asked me to'], ['Relative clauses', 'who / which'], ['Vision 2030', 'Our future'], ['Media & news', 'Reading articles'], ['Narratives', 'Writing a story'], ['Exam skills', 'Reading & writing']],
      stories: [
        { title: 'The inventor', lesson: 'Past continuous', scenes: [['💡', 'Huda was thinking about a new idea.'], ['🔧', 'She was building a small robot.'], ['🤖', 'Suddenly, the robot moved!'], ['🏅', 'Her robot won the school prize.']] },
        { title: 'If it rains…', lesson: 'First conditional', scenes: [['☁️', 'If it rains, we will stay home.'], ['🎲', 'If we stay home, we will play games.'], ['☀️', 'If it is sunny, we will go to the beach.'], ['😊', 'Every day can be fun!']] }
      ],
      questions: [['I have ... visited Makkah.', ['already', 'yesterday', 'tomorrow'], 0], ['She was ... when I called.', ['sleeping', 'sleep', 'slept'], 0], ['You ... wear a seatbelt.', ['must', 'mustn’t', 'can’t'], 0], ['If it rains, we ... stay home.', ['will', 'would', 'was'], 0], ['The phone was ... by Bell.', ['invented', 'invent', 'inventing'], 0], ['The girl ... won is my friend.', ['who', 'which', 'where'], 0], ['Have you ever ... to Abha?', ['been', 'go', 'went'], 0], ['They were ... football at 5.', ['playing', 'play', 'played'], 0]],
      sheets: {
        fill: [['She has ... her lunch.', ['eaten', 'ate', 'eat'], 0], ['We were ... TV at 8 pm.', ['watching', 'watch', 'watched'], 0], ['If you study, you ... pass.', ['will', 'are', 'did'], 0], ['The book ... I read was great.', ['which', 'who', 'when'], 0]],
        match: [['eat', 'eaten'], ['write', 'written'], ['go', 'gone'], ['see', 'seen']],
        classify: { bins: ['who (people)', 'which (things)'], items: [['the teacher', 0], ['my friend', 0], ['the doctor', 0], ['the car', 1], ['the book', 1], ['the phone', 1]] }
      },
      arrange: [['I', 'have', 'finished', 'my', 'homework'], ['If', 'it', 'rains', 'we', 'will', 'stay'], ['She', 'was', 'reading', 'a', 'book']],
      listen: []
    }
  }
};

window.SUBJECT.palette = ["#e5484d", "#3b7fe0", "#2fb35a", "#f29a1c"]; /* ألوان الأيقونات من الخلفية */

/* تطبيق مستقل للصف الخامس فقط */
(function () { var G = window.SUBJECT.grades; Object.keys(G).forEach(function (k) { if (+k !== 5) delete G[k]; }); })();
