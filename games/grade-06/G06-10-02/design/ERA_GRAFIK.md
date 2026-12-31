# ERA grafik tekniği listesi — G06-10-02

Ölçüm: tablet görünümünde masaüstü tarayıcıda yaklaşık 147 bin üçgen (önceki yapı 605 bin). Gerçek tablette ölçülmedi.

| Teknik | Durum | Not |
|---|---|---|
| Renderer ayarı, sRGB, ACES ton eşleme | kullanılıyor | `ERA.configureRenderer`, pozlama 1.05 |
| PBR malzeme | kullanılıyor | parke, top, forma, su birikintisi farklı pürüzlülük |
| Global aydınlatma (ucuz) | kullanılıyor | HemisphereLight |
| Temas gölgesi | kullanılıyor | oyuncu altında yumuşak koyu leke |
| Yumuşak dinamik gölge | N/A | ikinci çizim geçişi üçgen ve kare süresi bütçesini aşıyordu |
| Ortam gölgesi (SSAO) | N/A | tam ekran geçiş, tablette pahalı; temas lekesi aynı işi görüyor |
| Düzlem yansıma | N/A | parkede ikinci çizim; öğretime katkısı yok |
| Hacimsel sis | N/A | kapalı spor salonu |
| Hareket bulanıklığı | N/A | pasın ve oyuncunun yeri okunmalı |
| Parlama (bloom) | N/A | ışık saçan nesne yok; soru nesnelerini bulandırır |
| Normal haritası, prosedürel gürültü | N/A | oyuncak figür dili; parke dokusu kod ile çiziliyor |
| HDRI ortam ışığı | N/A | mat yüzeyli salon; fark görünmüyordu |
| Yüzey altı saçılma, kostik, Gerstner dalgası | N/A | ten/su efekti bu sahnede yok |
| GPU parçacık | N/A | konfeti InstancedMesh ile |
| GPU instancing | kullanılıyor | tribün, seyirci, konfeti |
| Renk düzenleme | N/A | forma renkleri takım bilgisidir, değiştirilmez |
| Fresnel kenar ışığı | N/A | halka ve numara etiketi ayırımı zaten sağlıyor |
| Alan derinliği | N/A | soru nesnesi bulanmamalı |
| Kamera yumuşatma | kullanılıyor | `1 - exp(-k·dt)` |
| Squash and stretch | N/A | top ve figür boyu konum bilgisidir |
| Coyote time | N/A | zıplama oyunu değil |
| Hitstop | N/A | süre baskısı ve sert vurgu yok |
| İz (decal) | N/A | pas yolu ayrı çizgiyle gösteriliyor |
| Rüzgâr | N/A | kapalı salon |
| İkincil hareket | N/A | küçük figürlerde görünmüyor; poz geçişi yumuşatılmış |
