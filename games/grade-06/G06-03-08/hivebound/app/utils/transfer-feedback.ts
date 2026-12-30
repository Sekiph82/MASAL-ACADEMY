export type RouteTransferMistake = 'both-counts' | 'near-count' | 'far-count' | 'choice' | 'reason'
export type BoardTransferMistake = 'small-count' | 'mixed-count' | 'choice' | 'reason'

/** First failed check points back to the relationship; a later check gives a worked repair. */
export function routeTransferFeedback(mistake: RouteTransferMistake, failedChecks: number): string {
  if (failedChecks < 2) {
    switch (mistake) {
      case 'both-counts': return 'İki planı ayrı hesapla: hedef 5 kart; yakın kutu 2, uzak kutu 5 kart taşır. Her kapasitenin hedefe nasıl ulaştığını düşün.'
      case 'near-count': return 'Yakın kutu 2 kart taşıyor. Hedef 5 karta ulaşana kadar 2’şer kartı say; hedefi aşmadan dur.'
      case 'far-count': return 'Uzak kutu hedef kadar kart taşıyor. Hedefi karşılamak için kaç kez gitmek yeterli olur?'
      case 'choice': return 'İki ziyaret sayısını karşılaştır. Daha az ziyaret gerektiren sayıyı seç.'
      case 'reason': return 'Gerekçende, seçtiğin kutunun taşıdığı kart sayısının 5 kartlık hedefe nasıl ulaştığını kullan.'
    }
  }

  switch (mistake) {
    case 'both-counts': return 'Yakın plan: 2 + 2 + 2 = 6 kartla hedef 5’e ulaşılır, yani 3 ziyaret. Uzak kutu 5 kartı tek seferde taşır, yani 1 ziyaret. Şimdi bu iki sonucu girip planı seç.'
    case 'near-count': return 'Yakın kutularla 2 + 2 = 4 kart olur; hedef 5 olduğu için bir ziyaret daha gerekir: toplam 3.'
    case 'far-count': return 'Uzak kutu 5 kart taşır ve hedef 5’tir; 5 ÷ 5 = 1 ziyaret.'
    case 'choice': return 'Karşılaştırma 3 yakın ziyarete karşı 1 uzak ziyarettir. Daha az ziyaretli planı seç.'
    case 'reason': return 'Uzak kutunun 5 kart kapasitesi 5 kartlık hedefi tek ziyarette karşılar; gerekçeni bu kapasiteye bağla.'
  }
}

/** The second transfer starts with a smaller cue; a worked repair appears only after another miss. */
export function boardTransferFeedback(mistake: BoardTransferMistake, failedChecks: number): string {
  if (failedChecks < 2) {
    switch (mistake) {
      case 'small-count': return 'İki panoyu da düşün: her biri 4 kart istiyor, küçük kutu 2 taşıyor. Her pano için ayrı kaç küçük kutu gerekir?'
      case 'mixed-count': return 'Büyük kutu yalnız bir panoya gidebilir. Önce bu panonun ziyaretini, sonra diğer panonun küçük kutu ziyaretlerini say.'
      case 'choice': return 'İki planın toplam ziyaretlerini karşılaştır; büyük kutu yalnız bir kez kullanılabiliyor.'
      case 'reason': return 'Gerekçende büyük kutunun kapasitesini ve yalnız bir panoya gidebilmesini birlikte kullan.'
    }
  }

  switch (mistake) {
    case 'small-count': return 'Her pano için 4 ÷ 2 = 2 küçük kutu ziyareti gerekir. İki pano için 2 + 2 = 4 ziyaret.'
    case 'mixed-count': return 'Bir büyük kutu bir panoya 4 kartı 1 ziyarette götürür; öteki panoda 4 ÷ 2 = 2 küçük kutu ziyareti gerekir. Karma planda küçük kutu ziyareti 2, toplam ziyaret 3 olur.'
    case 'choice': return 'Yalnız küçük kutularla 4 ziyaret; bir büyük ve iki küçük kutuyla 3 ziyaret gerekir. Daha az ziyaretli karma planı seç.'
    case 'reason': return 'Büyük kutu yalnız bir kez kullanılır ve tek panoya 4 kart götürür; diğer pano için iki küçük kutu ziyareti eklenir.'
  }
}
