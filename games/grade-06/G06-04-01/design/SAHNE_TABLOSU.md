# Sahne tablosu: cümle → sahnede ne var → uyuyor mu

Satırlar `game/rules.js` verisinden üretildi; “uyuyor” sütunu 90 sürümün ekran görüntüsüne tek tek bakılarak işlendi (2027-01-01, 1400x876 ve 1280x560).

| Seviye / görev | Sürüm | Söylenen | Sahnede | Uyuyor |
|---|---|---|---|---|
| L149 walk | 1 | First go to the bus stop. Then go to the bakery. | dokunulanlar: bakery, bus stop, park, shop | evet |
| L149 walk | 2 | First go to the park. Then go to the shop. | dokunulanlar: bakery, bus stop, park, shop | evet |
| L149 sign | 1 | We go to school by bus today. | dokunulanlar: bike, bus, car | evet |
| L149 sign | 2 | Let’s ride our bikes to school. | dokunulanlar: bike, bus, car | evet |
| L149 gate | 1 | Meet me at the school gate at eight o’clock. | dokunulanlar: school gate, bus stop, bakery | evet |
| L149 gate | 2 | I’m waiting at the bus stop. | dokunulanlar: school gate, bus stop, bakery | evet |
| L139 library | 1 | The library is between the art room and the gym. | dokunulanlar: art room, library, gym, science lab | evet |
| L139 library | 2 | The science lab is next to the gym. | dokunulanlar: art room, library, gym, science lab | evet |
| L139 two | 1 | We have art first. Then we have sport. | dokunulanlar: art room, library, gym, science lab | evet |
| L139 two | 2 | First we read books. Then we do an experiment. | dokunulanlar: art room, library, gym, science lab | evet |
| L139 where | 1 | Where is the gym? | kartlar: next to, It’s, the lab, under | evet |
| L139 where | 2 | Where is the library? | kartlar: the art room, It’s, next to, on | evet |
| L012 greet | 1 | Ring the bell. Then take the visitor card. | dokunulanlar: school map, bell, visitor card | evet |
| L012 greet | 2 | First look at the school map. Then ring the bell. | dokunulanlar: school map, bell, visitor card | evet |
| L012 card | 1 | Sam is our visitor. Give him the visitor card, please. | dokunulanlar: visitor card, school map, Sam | evet |
| L012 card | 2 | Sam can’t find the rooms. Give him the school map, please. | dokunulanlar: school map, visitor card, Sam | evet |
| L012 duty | 1 | New students, please meet the class leader at the library. | dokunulanlar: art room, library, gym | evet |
| L012 duty | 2 | New students, please go to the art room for your timetable. | dokunulanlar: art room, library, gym | evet |
| L140 start | 1 | Our lessons start at half past eight. | dokunulanlar: hour, min, ok; saat 7:00’de başlar | evet |
| L140 start | 2 | Our lessons start at nine o’clock. | dokunulanlar: hour, min, ok; saat 7:00’de başlar | evet |
| L140 finish | 1 | School finishes at quarter past three. | dokunulanlar: hour, min, ok; saat 7:00’de başlar | evet |
| L140 finish | 2 | School finishes at half past three. | dokunulanlar: hour, min, ok; saat 7:00’de başlar | evet |
| L140 table | 1 | What lesson do we have at ten o’clock? | dokunulanlar: Maths, English, Music | evet |
| L140 table | 2 | What lesson do we have after English? | dokunulanlar: Maths, English, Music | evet |
| L144 globe | 1 | Put the globe on the bookshelf, please. | dokunulanlar: globe, ball, bookshelf, box | evet |
| L144 globe | 2 | Put the ball in the box, please. | dokunulanlar: ball, globe, bookshelf, box | evet |
| L144 cat | 1 | Where is the cat? It’s under the desk. | dokunulanlar: on the desk, under the desk, in the box | evet |
| L144 cat | 2 | Look for the cat in the box. | dokunulanlar: on the desk, under the desk, in the box | evet |
| L144 seat | 1 | My bag goes on the chair and my books go on the desk. | dokunulanlar: school bag, books, desk, chair | evet |
| L144 seat | 2 | Put my books on the chair and my ball on the desk, please. | dokunulanlar: books, ball, chair, desk | evet |
| L146 ask | 1 | It’s very hot today. | kartlar: the window, May I, close, please?, open | evet |
| L146 ask | 2 | Do you need something? | kartlar: some water, May I, open, please?, drink | evet |
| L146 do | 1 | You mustn’t open the door. You may open the window. | dokunulanlar: door, window, water bottle | evet |
| L146 do | 2 | You may drink your water, but don’t open the window. | dokunulanlar: door, window, water bottle | evet |
| L148 stop | 1 | We mustn’t run or shout in class. | maya: idle,books, leo: run, nora: sit, ali: shout; dokunulanlar: Maya, Leo, Nora, Ali | evet |
| L148 stop | 2 | Don’t eat or sleep in the lesson. | maya: drink,apple, leo: idle,books, nora: lie, ali: wave; dokunulanlar: Maya, Leo, Nora, Ali | evet |
| L148 good | 1 | Put your hand up and wait. | mert: hand, ece: shout, sam: hand, leo: run; dokunulanlar: Mert, Ece, Sam, Leo | evet |
| L148 good | 2 | Read your book quietly. | mert: run, ece: idle,books, sam: shout, leo: sit,books; dokunulanlar: Mert, Ece, Sam, Leo | evet |
| L157 who | 1 | He usually reads, but now he is running. | mert: idle,books, sam: wave, leo: run; dokunulanlar: Mert, Sam, Leo | evet |
| L157 who | 2 | She usually walks, but now she is sleeping. | maya: walk, nora: lie, ece: wave; dokunulanlar: Maya, Nora, Ece | evet |
| L157 moment | 1 | Look! Who is reading at the moment? | maya: idle,books, leo: run, sam: sit,books, ali: wave; dokunulanlar: Maya, Leo, Sam, Ali | evet |
| L157 moment | 2 | Look! Who is waving at the moment? | maya: idle,books, leo: wave, sam: run, ali: wave; dokunulanlar: Maya, Leo, Sam, Ali | evet |
| L145 pairs | 1 | Maya and Leo, work in a pair at the red table. Ali, go to the blue table. | dokunulanlar: Maya, Leo, Ali, red table, blue table | evet |
| L145 pairs | 2 | Nora and Sam are a pair. Blue table, please. Mert, the red table. | dokunulanlar: Nora, Sam, Mert, red table, blue table | evet |
| L145 groups | 1 | Ali, work alone. Maya, Leo and Nora, work in a group. | dokunulanlar: Ali, Maya, Leo, Nora, single desk, big round table | evet |
| L145 groups | 2 | Sam, Ece and Mert are a group today. Maya works alone. | dokunulanlar: Sam, Ece, Mert, Maya, single desk, big round table | evet |
| L162 pencils | 1 | We need twenty-three pencils. | dokunulanlar: a bundle of ten, one, clear, ok | evet |
| L162 pencils | 2 | We need thirty-one pencils. | dokunulanlar: a bundle of ten, one, clear, ok | evet |
| L162 label | 1 | Put box fourteen on my desk, please. | dokunulanlar: box fourteen, box forty, box thirteen, desk, chair | evet |
| L162 label | 2 | Put box fifty on the chair, please. | dokunulanlar: box fifty, box fifteen, box thirty, desk, chair | evet |
| L159 give | 1 | Lost things! Ask your friends. | dokunulanlar: notebook, art case, lunch card, Leo, Maya, Nora | evet |
| L159 give | 2 | More lost things today! | dokunulanlar: water bottle, scarf, ball, Maya, Nora, Leo | evet |
| L159 whose | 1 | Whose notebook is it? | kartlar: notebook., It’s, his, her | evet |
| L159 whose | 2 | Whose bottle is it? | kartlar: her, bottle., It’s, his | evet |
| L141 take | 1 | Ask them what they like. | dokunulanlar: Maya, Leo, art corner, music corner, sports corner | evet |
| L141 take | 2 | Two friends need a club. | dokunulanlar: Nora, Ali, art corner, music corner, sports corner | evet |
| L141 why | 1 | Why do you like the art club? | kartlar: I can, Because, paint., there | evet |
| L141 why | 2 | Why do you like music? | kartlar: fun., Because, it’s, at | evet |
| L143 tools | 1 | Leo waters the plants. Maya collects the books. Nora cleans the board. | dokunulanlar: watering can, books, sponge, Maya, Nora, Leo | evet |
| L143 tools | 2 | Today Nora waters the plants, Leo cleans the board and Maya gets the paper. | dokunulanlar: watering can, sponge, paper, Maya, Nora, Leo | evet |
| L143 fix | 1 | The books are tidy and the board is clean, but the plants are thirsty. | dokunulanlar: watering can, sponge, books, board, plants; DURUM: books tidy, board clean, plants thirsty | evet |
| L143 fix | 2 | The plants are fine, but the board is dirty. | dokunulanlar: sponge, watering can, books, board, plants; DURUM: plants fine, board dirty | evet |
| L158 week | 1 | I play tennis on Monday and Friday. | dokunulanlar: Monday, Tuesday, Wednesday, Thursday, Friday | evet |
| L158 week | 2 | We have chess on Tuesday, Wednesday and Thursday. | dokunulanlar: Monday, Tuesday, Wednesday, Thursday, Friday | evet |
| L158 often | 1 | I swim every day from Monday to Wednesday. | dokunulanlar: Monday, Tuesday, Wednesday, Thursday, Friday | evet |
| L158 often | 2 | I read every school day except Friday. | dokunulanlar: Monday, Tuesday, Wednesday, Thursday, Friday | evet |
| L171 ask | 1 | There is a party on Friday! | kartlar: the party?, Where, When, is | evet |
| L171 ask | 2 | The match is in the gym! | kartlar: the match?, When, Where, is | evet |
| L171 pin | 1 | It’s in the library, at two o’clock. | dokunulanlar: “in the library”, “at two o’clock”, WHEN?, WHERE? | evet |
| L171 pin | 2 | Come to the gym at half past four. | dokunulanlar: “in the gym”, “at half past four”, WHEN?, WHERE? | evet |
| L174 collect | 1 | Please bring fourteen books to our table. | dokunulanlar: a bundle of ten, one, clear, ok | evet |
| L174 collect | 2 | We need twelve books, please. | dokunulanlar: a bundle of ten, one, clear, ok | evet |
| L174 deliver | 1 | Glue for the red table and paper for the blue table, please. | dokunulanlar: glue, paper, blue table, red table | evet |
| L174 deliver | 2 | The blue table needs crayons. The red table needs a ruler. | dokunulanlar: crayons, ruler, red table, blue table | evet |
| L173 path | 1 | First you read, next you draw, then you sing. | dokunulanlar: drawing stop, singing stop, reading stop | evet |
| L173 path | 2 | You sing before you read. You draw at the end. | dokunulanlar: drawing stop, singing stop, reading stop | evet |
| L173 steps | 1 | Go five steps. Then go three more steps. | dokunulanlar: one, one back, clear, ok | evet |
| L173 steps | 2 | Go nine steps. Oh! Go back two steps. | dokunulanlar: one, one back, clear, ok | evet |
| L166 clash | 1 | The flag team meets at eight. The choir sings at nine. | dokunulanlar: choir, flag team, eight o’clock, nine o’clock, ten o’clock | evet |
| L166 clash | 2 | The dance is at ten and the quiz is at eight. | dokunulanlar: dance, quiz, eight o’clock, nine o’clock, ten o’clock | evet |
| L166 free | 1 | We can’t meet at eight or at ten. We are busy. | dokunulanlar: our meeting card, eight o’clock, nine o’clock, ten o’clock | evet |
| L166 free | 2 | Nine and ten are full. When is the square free? | dokunulanlar: our meeting card, eight o’clock, nine o’clock, ten o’clock | evet |
| L006 pack | 1 | Tomorrow is Republic Day. Bring your flag and your water bottle. | dokunulanlar: flag, water bottle, scarf, books, school bag | evet |
| L006 pack | 2 | We have a show tomorrow. Please bring a red scarf and your crayons. | dokunulanlar: scarf, crayons, flag, ball, school bag | evet |
| L006 alarm | 1 | Please be at school at eight o’clock. | dokunulanlar: hour, min, ok; saat 7:00’de başlar | evet |
| L006 alarm | 2 | Please come at quarter to eight. | dokunulanlar: hour, min, ok; saat 7:00’de başlar | evet |
| L165 tidy | 1 | Put your books on the shelf and your ball in the box. | dokunulanlar: books, ball, box, desk, bookshelf | evet |
| L165 tidy | 2 | Put the crayons on the desk and the scarf in the box. | dokunulanlar: crayons, scarf, bookshelf, box, desk | evet |
| L165 night | 1 | First do your homework. Then have dinner. Then go to bed. | dokunulanlar: bed, homework, dinner | evet |
| L165 night | 2 | Have a shower before dinner. Read after dinner. | dokunulanlar: reading, dinner, shower | evet |

## Gösterimler (“Bak:”)

Her gösterim görevin kendi sahnesinden kurulur; anlatılan iş yapılır. Birim testi adı geçen her eşya, kişi ve rengin sahnede olduğunu denetler.

| Seviye / görev | Açıklama | Söylenen | Yapılan |
|---|---|---|---|
| L149 walk | Bak: Ece bakkala yürüyor. “Go to” bir yere git demek. | Look! I go to the shop. | go shop |
| L149 sign | Bak: Ece arabaya biniyor. “by car” arabayla demek. | I go to school by car. | go v_car; drive v_car |
| L149 gate | Bak: Ece fırına yürüyor. “Meet me” benimle buluş demek. | Meet me at the bakery. | go bakery |
| L139 library | Bak: Mert resim odasına yürüyor. “next to” yanında demek. | The art room is next to the library. | go art |
| L139 two | Bak: Mert laboratuvara yürüyor. | We have science. I go to the lab. | go lab |
| L139 where | Bak: Mert resim odasını gösterip yerini söylüyor. | Where is the art room? It’s next to the library. | go art; cards It’s next to the library. |
| L012 greet | Bak: Ms Demir okul haritasının yanına gidiyor. | Look! I look at the school map. | go map |
| L012 card | Bak: Ms Demir okul haritasını alıp Sam’e veriyor. | I give Sam the school map. | carry map sam |
| L012 duty | Bak: Mert spor salonunun kapısına yürüyor. | Listen! I go to the gym. | go gym |
| L140 start | Bak: Ms Demir ibreleri çeviriyor, saat on oluyor. | Look! It’s ten o’clock. | clock 10:00 |
| L140 finish | Bak: Ms Demir ibreleri ikiyi çeyrek geçeye getiriyor. | It’s quarter past two. | clock 2:15 |
| L140 table | Bak: Leo saat dokuzdaki dersin panosuna gidiyor. | At nine we have Maths. | go maths |
| L144 globe | Bak: Ms Demir kitapları alıp sıranın üstüne koyuyor. | I put the books on the desk. | carry books desk |
| L144 cat | Bak: Leo topunu arıyor ve kutunun kapağını kaldırıyor. | Where is my ball? It’s in the box. | go h_in; peek h_in |
| L144 seat | Bak: Sam topunu kutuya koyuyor. | My ball goes in the box. | carry ball box |
| L146 ask | Bak: Ms Demir izin cümlesini diziyor, sonra kapıyı kapatıyor. | May I close the door, please? | cards May I close the door, please?; close door |
| L146 do | Bak: Ms Demir sandalyeye oturuyor. “You may” yapabilirsin demek. | You may sit on the chair. | pose sit |
| L148 stop | Bak: Ms Demir bağırıyor, sonra başının üstüne çarpı koyuyor. “Don’t shout” bağırma demek. | Don’t shout! | pose shout; cross |
| L148 good | Bak: Ms Demir sandalyeye oturuyor. | I sit on the chair. | pose sit |
| L157 who | Bak: Ms Demir el sallıyor. “now” şu anda demek. | Look! I am waving now. | pose wave |
| L145 pairs | Bak: Ece davulun yanına gidiyor. “go to” bir yere git demek. | Ece, go to the drum, please. | send ece drum |
| L162 pencils | Bak: on iki için bir onluk demet, iki tek kalem. | Look! Twelve pencils. | count 12 |
| L159 give | Bak: Ece cetvelini arıyor. Gül Hanım cetveli ona veriyor. | Ece says: “My ruler!” I give Ece the ruler. | carry ruler ece |
| L141 take | Bak: Ece okumayı seviyor, kitapların yanına gidiyor. “because” çünkü demek. | Ece likes reading because it’s relaxing. | send ece books |
| L143 tools | Bak: Ali cetveli alıp sıranın üstüne koyuyor. | Ali puts the ruler on the desk. | carry ruler desk ali |
| L158 week | Bak: Ece perşembeye uzanıp dokunuyor. “on” günün önüne gelir. | I swim on Thursday. | go thu; reach thu; tick thu |
| L171 ask | Bak: Mert afişi gösterip üstünde ne olduğunu soruyor. “What” ne demek. | Look, a poster! What is on the poster? | cards What is on the poster? |
| L174 collect | Bak: on bir için bir onluk yığın ve bir tek kitap. | Look! Eleven books. | count 11 |
