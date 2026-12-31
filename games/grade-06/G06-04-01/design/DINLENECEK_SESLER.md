# Dinlenmesi gereken sesler

Hiçbirini henüz bir insan dinlemedi. Her biri için bakılacak: doğru ve anlaşılır telaffuz, 12 yaşa uygun hız, metinle aynı olması. L013/L014 için ayrıca olumlu cümlede sesin aşağı, izin sorusunda yukarı gittiği duyulmalı.

Dosyalar: `game/assets/audio/`

| Dosya | Seviye | Ses | Metin |
|---|---|---|---|
| school-assembly-announcement.wav | L004, L005 | kayıtlı eski ses | Good morning, students. The school assembly starts at nine o’clock in the main hall. Please bring your class banner. Ms. Lee will speak first. |
| republic-day-assembly-announcement.wav | L006 | Windows Microsoft Mark | Attention, students. Our Republic Day assembly begins at ten in the morning in the school garden. Please bring the blue class banner. Class leaders, help your groups line up. |
| republic-day-meaning-announcement.wav | L007 | Windows Microsoft Mark | Good morning, students. The Republic Day assembly begins in the main hall. The flag team is hanging red and white decorations, and the choir is practising the national anthem. The library group meets in the reading corner after lunch. |
| class-helper-book-duty-announcement.wav | L008 | Windows Microsoft Mark | Class helpers, listen carefully. Reading time is over. Storybooks are still on the group tables. The next class starts soon, and the library shelf has space for every book. Please make the classroom ready. |
| class-leader-assembly-announcement.wav | L009, L010 | Windows Microsoft David | Good morning, class. We are getting ready for the school assembly. I will check our class list, take the school flag, and help everyone line up. We will leave the classroom only when every student is ready. |
| quiet-entry-announcement.wav | L011 | Windows İngilizce ses | Good morning, students. Please enter quietly. The assembly begins in the main hall. Check the class list before you take your place. |
| visitor-guide-announcement.wav | L012 | Windows Microsoft David | Hello, students. A new student is at the front door. The assembly meeting place is now the school garden. Please show the visitor the way. Look at the school map before you leave. |
| permission-request-model.wav | L013 (soru) | Windows İngilizce ses | May I work in pairs for this activity, please? |
| positive-statement-model.wav | L013, L014 | Windows İngilizce ses | Students listen while the teacher is speaking. |
| class-leader-duty-model.wav | L015 | Windows İngilizce ses | A class leader helps their group line up for assembly. |
| classroom-supply-request.mp3 | L174 | Windows Microsoft David | Please bring two hundred and thirty-six books to the reading table by the window. |
| art-club-supply-request.mp3 | L174 | Windows Microsoft David | Please bring three hundred and fourteen paper packs to the art table. |

Ses kapalıyken ya da duyulamadığında çocuk "Duyamıyorum, metni göster" ile aynı metni okur; bu deneme bağımsız dinleme sayılmaz.

İki L174 dosyası `design/scripts/generate-supply-requests.ps1` ile üretildi (çevrimdışı, ücretsiz), sonra ffmpeg ile mp3 yapıldı.
