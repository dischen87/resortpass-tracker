import { passExample, passPrices } from '../../data/pass-comparison';
import type { PlanningLocalePack } from '../planning-types';

export const trPlanning = {
  "common": {
    "skip": "İçeriğe git",
    "menu": "Menü",
    "language": "Dil seç",
    "home": "Ana sayfa",
    "plannerLabel": "Ziyaretinizi planlayın",
    "answerLabel": "Kısa yanıt",
    "updatedLabel": "Gözden geçirilmiş",
    "sourcePrefix": "Kaynak",
    "onThisPage": "Bu sayfada",
    "relatedTitle": "Önerilen sonraki adımlar",
    "sourcesTitle": "Kaynaklar ve güncel bilgiler",
    "sourcesIntro": "Değişebilecek veriler, işletme kaynakları ve kamu kurumlarından alınır. Rezervasyon yapmadan önce, bağlantılı birincil kaynaktan fiyatları, saatleri ve kuralları tekrar kontrol edin.",
    "correctionLabel": "Yanlış bir bilgi var mı?",
    "correctionText": "Güncel olmayan bilgiler bulursanız bize haber verin. Belgelenmiş gerçekler, hesaplama varsayımları ve editoryal değerlendirmeler arasında net bir ayrım yapıyoruz.",
    "unofficial": "Bağımsız topluluk projesi",
    "footerText": "Europa-Park ile ilişkisi olmayan bağımsız planlama rehberi.",
    "overview": "Özet",
    "tool": "Planlama aracı",
    "decisions": "Karar verme yardımı",
    "faq": "Sıkça sorulan sorular",
    "notRecommendation": "Bilgi formu, tavsiye değil",
    "verifyBeforeVisit": "Ziyaretten önce doğrudan sağlayıcı ile onaylayın"
  },
  "navigation": {
    "parkGuide": "Europa-Park",
    "visitPlanner": "1 veya 2 gün",
    "costCalculator": "Maliyetler",
    "familyGuide": "Aileler",
    "rulanticaGuide": "Rulantica",
    "stayGuide": "Konaklama",
    "restaurantGuide": "Rust'ta yemek",
    "resortPassGuide": "ResortPass"
  },
  "pages": {
    "parkGuide": {
      "title": "Europa-Park'ı planlayın: bağımsız rehber ve hesaplayıcılar",
      "description": "Europa-Park ziyaretinizi pratik şekilde planlayın: 1 veya 2 gün, maliyetler, aile, Rulantica, konaklama ve Rust'taki restoranlar için etkileşimli araçlar.",
      "eyebrow": "Europa-Park planlama merkezi",
      "heading": "Europa-Park'ı gerçek ihtiyaçlarınıza göre planlayın",
      "answer": "İlk ziyaret için tam bir gün asgari süredir; özellikle çocuklarla, gösterilerle veya yoğun ziyaretçi sayısıyla iki gün genellikle daha rahattır. Planı genel bir en iyi 10 listesine göre değil; tarihe, grup türüne ve bütçeye göre yapın.",
      "sectionTitle": "Sorudan gerçekçi bir ziyaret planına",
      "sectionIntro": "Araçlar durumunuzu güncel verilerle ilişkilendirir. Resmî rezervasyonun yerini almazlar, ancak seyahatten önceki en önemli yanlış kararları almaktan kaçınmanıza yardımcı olurlar.",
      "points": [
        {
          "title": "Önce zamanı belirle",
          "text": "Varış saatini, öncelikli atraksiyonları ve beklenen yoğunluğu değerlendirerek parkta bir veya iki güne ihtiyacınız olup olmadığına karar verin.",
          "icon": "tabler:calendar-time"
        },
        {
          "title": "Toplam maliyet, sadece giriş ücreti değil",
          "text": "Park ve Rulantica girişlerini, otopark ve konaklamayı sabit sahte bir fiyat olarak değil, bir aralık olarak toplayın.",
          "icon": "tabler:calculator"
        },
        {
          "title": "Rotayı gruba uyarlayın",
          "text": "Boy, yaş, mola ihtiyacı ve ilgi alanları, iyi bir rotayı genel sıralamalardan daha fazla etkiler.",
          "icon": "tabler:route"
        }
      ],
      "faqs": [
        {
          "question": "Europa-Park'ı ziyaret etmek için kaç gün gerekir?",
          "answer": "Seçtiğiniz öne çıkan atraksiyonlar için bir tam gün yeterli olabilir. İlk kez gidenler, aileler, gösteriler ve daha az acele edilen bir ziyaret için genellikle iki gün daha gerçekçidir."
        },
        {
          "question": "Bu web sitesi resmi mi?",
          "answer": "Hayır. ResortPass Tracker bağımsız bir topluluk projesidir. Giriş, güvenlik ve geçerli kurallar için her zaman Europa-Park'ın resmi bilgilerini inceleyin."
        },
        {
          "question": "Hesap makinesi neden fiyat aralıkları gösteriyor?",
          "answer": "Europa-Park ve Rulantica tarih bazında çevrimiçi fiyatlar uygular. Resmi mağazada belirli bir gün seçmediğiniz sürece, bir aralık daha dürüst olur."
        }
      ]
    },
    "visitPlanner": {
      "title": "Europa-Park için 1 gün mü, 2 gün mü? Etkileşimli planlayıcı",
      "description": "Europa-Park'ta bir gün yeterli mi? Tarih, grup, varış, yoğunluk ve Rulantica'ya göre günlük rotası olan bir plan oluşturun.",
      "eyebrow": "1 veya 2 gün",
      "heading": "Europa-Park'ta kaç güne ihtiyacınız var?",
      "answer": "Erken varır ve net öncelikler belirlerseniz bir gün yeterlidir. İki gün; aileler, gösteriler ve çok sayıda tematik alan için daha güvenli seçenektir. Rulantica'yı da eklerseniz toplam iki ila üç gün planlamak genellikle daha uygundur.",
      "sectionTitle": "Ziyaret süresini gerçekten ne değiştirir",
      "sectionIntro": "Tüm gruplar aynı rotayı izlemeye ihtiyaç duymaz. Önce zaman bloklarını ve öncelikleri planlayın; gerçek bekleme süreleri ziyaret gününde kesin sırayı belirleyecektir.",
      "points": [
        {
          "title": "Bir gün: iyi seçin",
          "text": "Açılış saatinde başlayın, üç ila beş ana hedef arasında öncelik verin ve yakın tema alanlarında alternatifler hazırlayın.",
          "icon": "tabler:number-1"
        },
        {
          "title": "İki gün: parkı böl",
          "text": "Büyük atraksiyonları, aile etkinliklerini ve gösterileri parkın iki bölümüne dağıtarak yürüyüşleri ve tekrarları azaltın.",
          "icon": "tabler:number-2"
        },
        {
          "title": "Yoğunluk yüksekse zaman payı bırakın",
          "text": "Yemek, teknik arızalar ve ulaşım için zaman ayırın. Canlı bekleme süreleri, planı yerinde tekrar ayarlamaya yardımcı olur.",
          "icon": "tabler:clock-hour-4"
        }
      ],
      "faqs": [
        {
          "question": "Europa-Park bir günde görülebilir mi?",
          "answer": "Birçok önemli atraksiyonun tadını çıkarabilirsiniz, ancak nadiren hepsini. Planlayıcı, varış saatini, grubu ve yoğunluğu değerlendirir ve koşullar elverişsizse daha fazla zaman önerir."
        },
        {
          "question": "Rulantica aynı gün ziyaret edilmeli mi?",
          "answer": "Akşam girişi, suyla ilgilenen yetişkinler veya daha büyük çocuklar için uygun olabilir. Küçük çocuklar varsa veya su bölgesi öncelikli ise, ayrı bir gün daha rahat olur."
        },
        {
          "question": "Rota bekleme sürelerini garanti ediyor mu?",
          "answer": "Hayır. Hava durumu, arızalar ve gerçek yoğunluk planı değiştirebilir. Ziyaret günü resmi uygulamayı ve canlı bekleme sürelerini kontrol edin."
        }
      ]
    },
    "costCalculator": {
      "title": "Europa-Park 2026 maliyet hesaplayıcı: girişler, otopark ve otel",
      "description": "Yetişkinler, çocuklar, 1 veya 2 gün, Rulantica, otopark ve konaklama için gerçekçi bir Europa-Park maliyet aralığı hesaplayın.",
      "eyebrow": "Toplam maliyet",
      "heading": "Europa-Park ziyaretinizin toplam maliyeti ne kadar?",
      "answer": "Giriş sadece bütçenin bir parçasıdır. Hesaplayıcı, tarihe göre giriş aralıklarını otopark, Rulantica ve konaklama bütçeniz ile birleştirir ve bilerek bir minimum ve maksimum gösterir.",
      "sectionTitle": "Fiyatları kullanışlı bir bütçeye dönüştürme",
      "sectionIntro": "Resmî fiyat aralıklarını kullanıyoruz, ancak otel fiyatı uydurmuyoruz. Konaklama, yemek ve ulaşım tutarlarını kendi tahmininiz olarak girersiniz.",
      "points": [
        {
          "title": "Tarihe göre fiyatlar aralık olarak",
          "text": "Belirli bir giriş tarihi olmadan, tek bir promosyon fiyatından ziyade bir aralık daha güvenilirdir.",
          "icon": "tabler:arrows-horizontal"
        },
        {
          "title": "Kişi başı aile bütçesi",
          "text": "Toplam ve kişi başı tutar, 1 ve 2 gün seçenekleri arasında karşılaştırmayı kolaylaştırır.",
          "icon": "tabler:users"
        },
        {
          "title": "Varsayımlar her zaman görünür",
          "text": "Konaklama ve ek masraflar, her varsayımı değiştirebilmen için ayrı ayrı gösterilmektedir.",
          "icon": "tabler:list-details"
        }
      ],
      "faqs": [
        {
          "question": "Hesap makinesi fiyatları garanti ediliyor mu?",
          "answer": "Hayır. Bunlar gözden geçirme tarihli resmi fiyat aralıklarıdır. Mevcudiyet, tarih, yönetim giderleri ve rezervasyon kanalı nihai fiyatı değiştirebilir."
        },
        {
          "question": "Neden ortalama bir otel fiyatı kullanılmıyor?",
          "answer": "Konaklama fiyatları tarih, doluluk ve iptal koşullarına çok bağlıdır. Bu yüzden kontrol ettiğiniz gerçek bir fiyatı kendiniz giriyorsunuz."
        },
        {
          "question": "Yemek ve seyahat dahil mi?",
          "answer": "Henüz otomatik olarak eklenmiyor. Bu maliyetler çıkış noktasına ve alışkanlıklara göre çok değişir; bu nedenle ek bir kişisel pay ayırmak faydalıdır."
        }
      ]
    },
    "familyGuide": {
      "title": "Çocuklarla Europa-Park: boy filtresi ve aile planı",
      "description": "Europa-Park'ı bebek, küçük çocuk veya okul çağındaki çocuklarla planlayın: atraksiyonları yaşa ve boya göre filtreleyin, refakatçi gereksinimini ve molaları belirleyin.",
      "eyebrow": "Aileler ve çocuklar",
      "heading": "Hangi atraksiyonlar çocuğunuz için uygundur?",
      "answer": "Birçok atraksiyonda yaş ve boy birlikte dikkate alınır. Aracı ön seçim için kullanın; sahadaki boy ölçüm çubuğunu, tabelaları ve personel talimatlarını her zaman yeniden kontrol edin.",
      "sectionTitle": "Bir aile planı yalnızca bir atraksiyon listesi değildir",
      "sectionIntro": "Molalar, yemek, bebek bezi değişimi, farklı boydaki kardeşler ve olası eşlik kuralları, favori atraksiyonlar kadar rotayı etkiler.",
      "points": [
        {
          "title": "Yaşı ve boyu birleştirin",
          "text": "Arama motoru, her atraksiyonun resmi sayfalarına göre minimum gereklilik ile bir yetişkin eşlik ihtimali arasındaki farkı ayırt eder.",
          "icon": "tabler:ruler-measure"
        },
        {
          "title": "Sakin bloklar planlayın",
          "text": "Kapalı atraksiyonlar, oyun alanları ve gösteriler, daha yoğun deneyimler arasında dinlenme imkanı sağlar.",
          "icon": "tabler:zzz"
        },
        {
          "title": "Sahada yeniden kontrol edin",
          "text": "Güvenlik kuralları değişebilir ve bağlayıcı talimatlar her atraksiyonun girişinde gösterilir.",
          "icon": "tabler:shield-check"
        }
      ],
      "faqs": [
        {
          "question": "Sadece boy yeterli mi?",
          "answer": "Hayır. Bazı atraksiyonlar ayrıca minimum yaş veya belirli yaş veya boy sınırına kadar bir yetişkin eşlik etmesini gerektirir."
        },
        {
          "question": "Arama motoru binmeyi garanti ediyor mu?",
          "answer": "Hayır. Güncel kurallar, sahadaki ölçüm ve park personelinin kararı geçerlidir. Sağlık, fiziksel yapı, hamilelik veya teknik değişiklikler başka sınırlamalar getirebilir."
        },
        {
          "question": "Baby-Switch nedir?",
          "answer": "Belirli atraksiyonlarda, çocuğun sorumluları sırayla binebilir. Her durumda nasıl işlediğini atraksiyonda doğrudan sorun."
        }
      ]
    },
    "rulanticaGuide": {
      "title": "Rulantica'yı planlayın: tam gün, akşam bileti veya kombinasyon?",
      "description": "Rulantica ile Europa-Park'ı birleştirin: günlük, akşam veya Moonlight bileti; çocuklar, hazırlık listesi ve ziyaret süresi için etkileşimli karar desteği.",
      "eyebrow": "Europa-Park + Rulantica",
      "heading": "Rulantica kaçamağınıza nasıl uyuyor?",
      "answer": "Rulantica'da tam bir gün, aileler ve su parkı meraklıları için en rahat seçenektir. Akşam biletleri veya Moonlight, grubun yaşı ve enerjisi uygunsa ek seçenek olarak daha uygundur.",
      "sectionTitle": "Giriş saatini amacınıza göre seçin",
      "sectionIntro": "Su parkı normalde akşama kadar açıktır. Önemli olan, Rulantica'nın ana hedef mi yoksa parktan sonra ek bir etkinlik mi olacağıdır.",
      "points": [
        {
          "title": "Günlük giriş",
          "text": "Özellikle tam bir günü Rulantica'ya ayırırsanız çocuk alanları, kaydıraklar, molalar ve mevsimlik açık alanlar için daha fazla zamanınız olur.",
          "icon": "tabler:sun"
        },
        {
          "title": "Akşam veya Moonlight",
          "text": "Daha az zaman ve genellikle daha düşük bir fiyat, ancak uzun bir günün ardından daha az enerji.",
          "icon": "tabler:moon-stars"
        },
        {
          "title": "Bavul listesini dikkatle inceleyin",
          "text": "Havlu ve mayo getirin ve geçerli kuralları önceden kontrol edin; günlük ziyaretçiler rastgele bir şekilde havlu kiralamaya güvenmemelidir.",
          "icon": "tabler:backpack"
        }
      ],
      "faqs": [
        {
          "question": "Rulantica için sadece akşam bileti yeterli mi?",
          "answer": "Bazı kaydıraklar veya günün kısa bir finali için yeterli olabilir. Küçük çocuklu aileler ve çok sayıda alanı deneyimlemek isteyenler genellikle tam günden daha fazla yararlanır."
        },
        {
          "question": "Europa-Park ve Rulantica aynı gün ziyaret edebilir mi?",
          "answer": "Teknik olarak evet, ancak kombinasyon zorlu ve öncelik vermeyi gerektiriyor. Araç, park günlerini, çocukları ve istenen ritmi dikkate alıyor."
        },
        {
          "question": "Rulantica'da havlu kiralanabilir mi?",
          "answer": "Resmî sıkça sorulan sorulara göre, günlük ziyaretçiler için düzenli bir havlu kiralama hizmeti mevcut değil. Kendi havlunu getir ve gitmeden önce bilgileri tekrar kontrol et."
        }
      ]
    },
    "stayGuide": {
      "title": "Europa-Park yakınlarında konaklama: otel, Rust ve çevresini karşılaştırın",
      "description": "Europa-Park yakınlarında nerede uyuyacağını karşılaştırın: tema oteli, pansiyon, daire, kamp ve çevreyi zaman tasarrufu, mutfak ve ulaşım açısından.",
      "eyebrow": "Konaklama",
      "heading": "Ziyaret planınıza hangi konaklama uyuyor?",
      "answer": "En iyi konaklama sadece oda fiyatına bağlı değildir. Erken giriş, mesafeler, ulaşım, kendi mutfak imkanları, iptal koşulları ve grup toplam maliyetini karşılaştırın.",
      "sectionTitle": "Rastgele bir otel sıralaması yerine senaryolar",
      "sectionIntro": "Karşılaştırma, konaklama türlerini ve doğrulanması gereken noktaları gösterir. Doğrulanmamış fiyatlardan ve belirli tesisler için sıralama yapmaktan özellikle kaçınır.",
      "points": [
        {
          "title": "Tesisin avantajları",
          "text": "Resmi temalı oteller erken giriş ve ulaşım sunabilir; tarihine göre bunu kontrol et ve hangi atraksiyonların açık olacağını gör.",
          "icon": "tabler:sparkles"
        },
        {
          "title": "Rust ve mutfaklı konaklama",
          "text": "Pansiyonlar ve daireler kısa mesafeler veya mutfak sunabilir, ancak her hizmeti ilgili tesisle teyit etmelisiniz.",
          "icon": "tabler:building-cottage"
        },
        {
          "title": "Çevre ve ulaşım",
          "text": "Daha düşük oda fiyatı; otopark, son otobüs ve ek yolculuklar hesaba katılınca avantajını yitirebilir.",
          "icon": "tabler:bus"
        }
      ],
      "faqs": [
        {
          "question": "Europa-Park resmi otelleri her zaman en iyi seçenek midir?",
          "answer": "Hayır. Tatil köyünün avantajları ve konforu önemliyse iyi bir seçenektirler. Yemek yapmak, büyük gruplar veya başka bir bütçe için bağımsız konaklama daha uygun olabilir."
        },
        {
          "question": "Karşılaştırma otellerin güncel fiyatlarını gösteriyor mu?",
          "answer": "Hayır. Güvenilir bir fiyat için tarihler, doluluk ve rezervasyon koşulları gerekir. Bu nedenle maliyet hesaplayıcısı, sizin kontrol ettiğiniz konaklama fiyatını kullanır."
        },
        {
          "question": "Rust dışında hangi yerleri dikkate almak uygundur?",
          "answer": "Diğerleri arasında Ringsheim, Herbolzheim ve Erlebnisregion bölgesinin diğer belediyeleri bulunmaktadır. Belirleyici olan, belirli bağlantı ve ziyaret günü için son dönüş seçeneğidir."
        }
      ]
    },
    "restaurantGuide": {
      "title": "Europa-Park sonrası Rust'taki restoranlar: doğrulanmış rehber",
      "description": "Rust'ta akşam yemeği için restoranlar bulun: kaynaklarla doğrulanmış tarafsız kayıtlar, mutfak türü, servis, belirsizlikler ve doğrudan bağlantılar.",
      "eyebrow": "Rust'ta yemek",
      "heading": "Park kapandıktan sonra Rust'ta nerede akşam yemeği yenir?",
      "answer": "Rehber bir en iyiler listesi değildir. Doğrulanabilir birincil veya belediye kaynağı olan işletmeleri gösterir ve hangi çalışma saatlerini, rezervasyonları ve beslenme gereksinimlerini doğrudan teyit etmeniz gerektiğini belirtir.",
      "sectionTitle": "Doğrulanmamış restoran sıralamalarından daha yararlı",
      "sectionIntro": "Açılış saatleri ve kapalı günler değişebilir. Bu nedenle her kayıtta belgelenmiş mutfak türünü, servis bilgisini ve açık soruları ayrı gösteriyoruz.",
      "points": [
        {
          "title": "Yıldızlar yerine kaynaklar",
          "text": "Platformların değerlendirmelerini kalite kanıtı olarak kullanmıyoruz, bunun yerine işletmenin ve belediyenin sayfalarına bağlantı veriyoruz.",
          "icon": "tabler:source-code"
        },
        {
          "title": "Görülebilir akşam yemeği servisi",
          "text": "Filtre yalnızca belgelenmiş servis bilgilerini kullanır. Yine de, ziyaret gününde mutfak saatlerini doğrulamanız gerekir.",
          "icon": "tabler:clock"
        },
        {
          "title": "Uydurulmuş diyet filtreleri yok",
          "text": "Sadece mevcut ve güvenilir veriler olduğunda vegan, glutensiz veya alerjiye uygun seçenekleri gösteriyoruz.",
          "icon": "tabler:salad"
        }
      ],
      "faqs": [
        {
          "question": "Rehberdeki restoranlar tavsiye mi?",
          "answer": "Hayır. Bir kayıt yalnızca işletmenin izlenebilir bir kaynağa dahil olduğu anlamına gelir. Lezzet, kalite veya masa bulunabilirliğini değerlendirmedik."
        },
        {
          "question": "Saatler garanti mi?",
          "answer": "Hayır. Özel açılış saatleri, tatiller ve mutfak programları kısa süreli değişebilir. Gitmeden önce tesisin bağlantısını kullanın veya arayın."
        },
        {
          "question": "Mesafeler neden görünmüyor?",
          "answer": "Güvenilir bir yürüme süresi, gerçek başlangıç noktasına ve rotaya bağlıdır. Bu verileri, haritalar veya yerinde kontrol ile tutarlı bir doğrulama olduğunda ekleyeceğiz."
        }
      ]
    },
    "resortPassGuide": {
      "title": "Europa-Park ResortPass 2026: müsaitlik, fiyatlar ve kurallar",
      "description": "ResortPass Silver ve Gold: satış durumu, fiyatlar, ziyaret günleri, rezervasyon, Rulantica ve bağımsız müsaitlik uyarısını anla.",
      "eyebrow": "ResortPass rehberi",
      "heading": "Europa-Park ResortPass hakkında her şey",
      "answer": "Silver ve Gold’un güncel satın alınabilirliğini canlı takip aracından kontrol et. Silver daha ucuzdur ve belirli günlerle sınırlıdır; Gold daha esnektir ve Rulantica'da ek avantajlar içerir.",
      "sectionTitle": "Kullanıma göre yıllık kartı seçin",
      "sectionIntro": "Fiyat tek önemli unsur değildir. Daha önemli olan olası ziyaret günleri, esneklik, Rulantica kullanımı ve kartın gerçek mevcudiyetidir.",
      "points": [
        {
          "title": "Önce satış durumunu kontrol edin",
          "text": "Takipçi, resmi mağazayı düzenli olarak kontrol eder ve gerçek satışı, duyurulardan veya bekleme kuyruklarından ayırır.",
          "icon": "tabler:bell-ringing"
        },
        {
          "title": "Silver ve Gold",
          "text": "Silver belirli ziyaret günlerine sahiptir; Gold daha fazla esneklik sunar ve Rulantica için iki adet günlük bilet içerir.",
          "icon": "tabler:scale"
        },
        {
          "title": "Kuralları portaldan kontrol edin",
          "text": "Rezervasyonlar, hariç tutulan günler ve koşullar değişebilir, bu yüzden satın almadan önce resmi kaynaktan gözden geçirin.",
          "icon": "tabler:shield-check"
        }
      ],
      "faqs": [
        {
          "question": "ResortPass ne zaman tekrar satışa sunulacak?",
          "answer": "Yeni satış tarihleri için resmi duyuruları kontrol et. Takip aracı, resmi mağaza Silver veya Gold’u gerçekten satışa sunduğunda bildirim gönderir."
        },
        {
          "question": "ResortPass ne kadar?",
          "answer": `Resmi son denetime göre, Silver yetişkinler için ${passPrices.silverAdult} euro ve çocuklar ve yaşlılar için ${passPrices.silverReduced} euro tutmaktadır; Gold sırasıyla ${passPrices.goldAdult} ve ${passPrices.goldReduced} euro tutmaktadır.`
        },
        {
          "question": "İzleyici Europa-Park ile bağlantılı mı?",
          "answer": "Hayır. Bağımsız bir topluluk projesidir. Satın alma, sözleşme ve bağlayıcı hizmetler yalnızca resmi tedarikçilerle yönetilmektedir."
        }
      ]
    },
    "resortPassCompare": {
      "title": "ResortPass Silver veya Gold? Karşılaştırma ve seçim yardımı",
      "description": "ResortPass Silver ile Gold'u fiyat, ziyaret günleri, esneklik, Rulantica ve kullanım durumlarına göre karşılaştırın.",
      "eyebrow": "Silver ile Gold karşılaştırması",
      "heading": "Hangi ResortPass parkı ziyaret etme şekline uyar?",
      "answer": "Silver, belirlenmiş günler senin için uygunsa ve daha düşük fiyat ön plandaysa daha uygundur. Gold ise en yüksek esnekliği arıyorsan ve dahil olan Rulantica günlerini gerçekten kullanacaksan daha avantajlıdır.",
      "sectionTitle": "En pahalı kart otomatik olarak daha iyi değildir",
      "sectionIntro": "Gerçek ziyaret günlerini ve ek avantajları karşılaştır. Kullanmadığın esneklik veya Rulantica girişleri değer katmaz.",
      "points": [
        {
          "title": "Silver: planlama ile daha düşük fiyat",
          "text": "Önceden tarihleri belirleyebiliyorsan ve yayımlanan günler takvimine uyuyorsa uygundur.",
          "icon": "tabler:calendar-check"
        },
        {
          "title": "Gold: daha fazla esneklik",
          "text": "Daha sık, spontane ziyaretler yapan ve Rulantica için dahil edilen iki günlük bileti kullanacak kişiler için uygundur.",
          "icon": "tabler:crown"
        },
        {
          "title": "Günlük girişlerle karşılaştır",
          "text": "Gerçekten yapacağınız ziyaret sayısını hesaplayın ve bunu tarihe göre bilet fiyatlarıyla karşılaştırın.",
          "icon": "tabler:calculator"
        }
      ],
      "faqs": [
        {
          "question": "Silver için hariç tutulan günler var mı?",
          "answer": "Silver daha önce tanımlanmış açılış günlerinde geçerlidir. Resmi sayfa ve ResortPass portalındaki güncel liste geçerlidir."
        },
        {
          "question": "Gold, Rulantica girişlerini içeriyor mu?",
          "answer": "Operatörün güncel bilgilerine göre Gold, Rulantica için iki adet günlük bilet içerir. Kullanmadan önce koşulları ve rezervasyonu resmî kaynaktan doğrulayın."
        },
        {
          "question": "Bir kart kaç ziyaretten sonra avantajlı olur?",
          "answer": `Ayrı günlük biletler ${passPrices.park.low} € ise uygun günlerde Silver (${passPrices.silverAdult} €) ${passExample.thresholds.silver}. ziyaretten itibaren daha ucuzdur. Gold (${passPrices.goldAdult} €) için bu sayı ${passExample.thresholds.gold}. ziyarettir. Hesap Rulantica olmadan bir kart yılı için, kart satılıyorsa ve tarihler müsaitse geçerlidir.`
        }
      ]
    },
    "resortPassPrices": {
      "title": "ResortPass 2026 fiyatları: Silver, Gold ve günlük girişler",
      "description": "Yetişkinler, çocuklar ve yaşlılar için ResortPass'in mevcut fiyatları, tarihine göre Europa-Park günlük biletleri ile karşılaştırılmıştır.",
      "eyebrow": "2026 Fiyatları",
      "heading": "ResortPass, Silver ve Gold ne kadar?",
      "answer": `Son resmi kontrol: Yetişkinler için Silver, ${passPrices.silverAdult} euro ve çocuklar ve yaşlılar için ${passPrices.silverReduced} euro; sırasıyla Gold, ${passPrices.goldAdult} ve ${passPrices.goldReduced} euro. Güncel satış durumunu canlı takip aracından ve resmi bilet mağazasından kontrol et.`,
      "sectionTitle": "Fiyatı kullanım ile birlikte değerlendir",
      "sectionIntro": "Günlük biletlerin fiyat aralıkları tarihine göre değişir. Bu yüzden bir yıllık kart, evrensel bir rakama göre değil, gerçek tarihlerine göre avantaj sağlar.",
      "points": [
        {
          "title": "Silver",
          "text": `Yetişkinler için ${passPrices.silverAdult} euro; ${passPrices.silverReduced} euro ise 4–11 yaş arası çocuklar ve 60 yaş ve üzeri kişiler içindir. Birincil kaynağın tarihini dikkate alın.`,
          "icon": "tabler:circle-letter-s"
        },
        {
          "title": "Gold",
          "text": `Yetişkinler için ${passPrices.goldAdult} euro; çocuklar ve yaşlılar için ${passPrices.goldReduced} euro. Ayrıca iki Rulantica günlük bileti gibi avantajlar içerir.`,
          "icon": "tabler:circle-letter-g"
        },
        {
          "title": "Satışta olması şarttır",
          "text": "Fiyat karşılaştırması yalnızca istediğiniz kart gerçekten satıştaysa anlamlıdır. Güncel satış durumunu kontrol edin.",
          "icon": "tabler:shopping-cart"
        }
      ],
      "faqs": [
        {
          "question": "2026 fiyatları mı?",
          "answer": "Tutarlar belirtilen inceleme tarihinde resmî bilet sayfasından alınmıştır. İşletmeci fiyatları ve koşulları değiştirebilir."
        },
        {
          "question": "Özel tarifeler var mı?",
          "answer": "Resmi sayfa çocuklar, yaşlılar ve belirli belgeler için indirimli fiyatlar göstermektedir. Belgeler ve geçerli koşullar bağlayıcıdır."
        },
        {
          "question": "Şimdi ResortPass satın alabilir miyim?",
          "answer": "Canlı takip aracını son kontrol saatiyle birlikte incele. Silver veya Gold yalnızca resmi bilet mağazasında satışa sunulduklarında satın alınabilir."
        }
      ]
    },
    "resortPassReservation": {
      "title": "ResortPass ile ziyaret rezervasyonları: günler, portal ve otel misafirleri",
      "description": "ResortPass ile rezervasyonlar nasıl çalışır: gün kaydı, kontenjanlar, otel rezervasyonu ve portaldaki geçerli kurallar.",
      "eyebrow": "Rezervasyon",
      "heading": "ResortPass ile ziyaretinizi rezerve etmeniz gerekiyor mu?",
      "answer": 'Evet. Günübirlik konuklar her Europa-Park ziyareti için ResortPass portalından önceden rezervasyon yapar. Kontenjana göre aynı anda en fazla 5 tarih seçilebilir.',
      "sectionTitle": "Çıkmadan önce üç şeyi kontrol edin",
      "sectionIntro": 'ResortPass bir yıl geçerlidir. Yeni kartın süresi satın alımdan sonraki 14 gün içinde başlamalıdır.',
      "points": [
        {
          "title": "Kart portalını açın",
          "text": "Orada geçerliliği, kaydedilen ziyaret günlerini ve kontenjanla ilgili güncel bilgileri kontrol edin.",
          "icon": "tabler:login-2"
        },
        {
          "title": "Otel rezervasyonunu kontrol edin",
          "text": "Güncel sıkça sorulan soruları okuyarak ziyaret günlerinin tatil köyündeki belirli konaklamanızla bağlantılı olup olmadığını ve bunu nasıl yapacağınızı öğrenin.",
          "icon": "tabler:hotel-service"
        },
        {
          "title": "Onayı kaydedin",
          "text": "Ziyaret gününde kartı ve rezervasyon belgesini resmî uygulamada veya belirtilen formatta hazır bulundurun.",
          "icon": "tabler:ticket"
        }
      ],
      "faqs": [
        {
          "question": 'ResortPass günlük rezervasyonumu değiştirebilir veya iptal edebilir miyim?',
          "answer": 'Evet. Kullanılmayan günleri çevrimiçi iptal edin. Tarihi değiştirmek için mağazada ücretsiz rezervasyonu iptal edip boş olan yeni bir tarihi ayırtın.'
        },
        {
          "question": "Bir otel rezervasyonu otomatik olarak park rezervasyonunu içerir mi?",
          "answer": 'Geçerli kartla Europa-Park tema otelleri ile Silver Lake City, konaklama sırasında parkın açık olduğu günler için, Silver kapsamı dışındaki günlerde bile, giriş rezervasyonu yapar.'
        },
        {
          "question": "Kontenjan dolarsa ne olur?",
          "answer": 'Kontenjan doluysa başka tarih seçin veya portalı daha sonra kontrol edin. İptallerle yer açılabilir.'
        }
      ]
    },
    "resortPassRulantica": {
      "title": "ResortPass ve Rulantica: Gold avantajları ve rezervasyon",
      "description": "ResortPass Gold hangi Rulantica avantajlarını içerir? İki adet günlük bilet, planlama, rezervasyon ve Silver ile farklar.",
      "eyebrow": "ResortPass + Rulantica",
      "heading": "ResortPass, Rulantica için neleri içeriyor?",
      "answer": "Operatörün güncel bilgilerine göre ResortPass Gold, Rulantica için iki adet günlük bilet içerir; Silver içermez. Ziyaretten önce rezervasyonu, geçerliliği ve olası kapasite sınırlarını resmî kaynaktan doğrulayın.",
      "sectionTitle": "İki Rulantica gününden gerçekten yararlanın",
      "sectionIntro": "Avantaj, yalnızca dahil edilen günler seyahatinizle uyumluysa ve zamanında rezervasyon yapabiliyorsanız değer katar.",
      "points": [
        {
          "title": "Gold avantajını planlayın",
          "text": "İki günü, park gününün sonunda plansız bir ek olarak değil, yıllık planınızın ayrı bir parçası olarak değerlendirin.",
          "icon": "tabler:droplet-filled"
        },
        {
          "title": "Silver'ı ayrı hesaplayın",
          "text": "Silver ile, Rulantica biletleri ayrı olarak bütçelenmeli ve müsaitlik durumuna göre rezerve edilmelidir.",
          "icon": "tabler:receipt-euro"
        },
        {
          "title": "Mevcut zamanı kontrol edin",
          "text": "Aileler için Rulantica'da tam bir gün geçirmek, parkta geçen tam bir günün ardından aceleyle geçiş yapmaktan genellikle daha değerlidir.",
          "icon": "tabler:clock-hour-8"
        }
      ],
      "faqs": [
        {
          "question": "Gold kaç Rulantica günü içeriyor?",
          "answer": "Güncel resmî koşullara göre Gold, Rulantica için iki adet günlük bilet içerir. Kullanımda operatörün geçerli koşulları uygulanır."
        },
        {
          "question": "Silver, Rulantica'yı içeriyor mu?",
          "answer": "Mevcut karşılaştırmaya göre Silver, Rulantica'yı standart bir avantaj olarak içermez. İhtiyacınız olan biletleri ayrıca bütçelemelisiniz."
        },
        {
          "question": "Dahil olan günleri rezerve etmek gerekiyor mu?",
          "answer": 'Evet. Konaklayanlar da iki kişisel Rulantica ziyaretini önceden ResortPass portalından ayırtmalıdır. Gold ile birlikte süreleri dolar.'
        }
      ]
    }
  },
  "visitPlanner": {
    "eyebrow": "Etkileşimli planlayıcı",
    "title": "Gerçekçi gününüz",
    "intro": "Süreyi, grubu ve koşulları seçin. Dakika dakika sahte bir kesinlik değil, sağlam bir sıra elde edeceksiniz.",
    "dateLabel": "Ziyaret tarihi",
    "daysLabel": "Parkta planlanan günler",
    "days": [
      "1 gün",
      "2 gün",
      "3 gün"
    ],
    "groupLabel": "Öncelik",
    "groups": {
      "balanced": "Dengeli",
      "family": "Aile ve çocuklar",
      "thrill": "Hız trenleri ve aksiyon",
      "shows": "Gösteriler ve sakin ritim"
    },
    "arrivalLabel": "Varış",
    "arrivals": {
      "early": "Açılıştan önce",
      "opening": "Açılış saatinde",
      "late": "10:30'den sonra"
    },
    "crowdLabel": "Tahmini yoğunluk",
    "crowds": {
      "low": "Daha düşük",
      "medium": "Orta",
      "high": "Yüksek"
    },
    "rulanticaLabel": "Rulantica'yı dahil et",
    "submit": "Plan oluştur",
    "resultTitle": "Senin önerin",
    "resultLead": "Net önceliklerle planla",
    "resultDays": "Toplam önerilen günler",
    "routeLabel": "Gün planı",
    "morning": "Sabah",
    "midday": "Öğle",
    "afternoon": "Öğleden sonra",
    "evening": "Akşam",
    "notes": {
      "early": "Resmî açılıştan önce girişte olun ve üç ana hedef belirleyin.",
      "late": "Geç kalırsanız, çok hızlı bir şekilde her şeyi yapmaya çalışmaktansa ikinci bir gün daha güvenlidir.",
      "busy": "Yoğunluk varsa, canlı bekleme sürelerini kullanın ve alanlara göre alternatifler hazırlayın.",
      "rulantica": "Küçük çocuklar varsa veya su öncelikliyse, Rulantica günü bağımsız bir gün olarak değerlendirin.",
      "family": "Yemek ve dinlenme için sabit bloklar planlayın, ayrıca en az bir kapalı alternatif olsun.",
      "thrill": "Single Rider ve VirtualLine'i ancak ziyaret günü gerçekten mevcutlarsa kullanın.",
      "shows": "Önce gösteri saatlerini kontrol edin ve rotayı bu randevulara göre düzenleyin."
    },
    "routes": {
      "balanced": [
        "İki önemli atraksiyonla başlayın ve parkın aynı bölgesinde kalın.",
        "Erken ya da geç yemek yiyin; ardından kapalı bir atraksiyonu veya gösteriyi sakin bir zaman bloğu olarak kullanın.",
        "Bitişik tematik alanları gezin ve bölge değiştirmeden önce canlı bekleme sürelerini karşılaştırın.",
        "Kalan bir önceliği tamamlayın, hediyelik eşyalar için zaman bırakın ve parkın kapanış saatinin uzatılıp uzatılmadığını kontrol edin."
      ],
      "family": [
        "Uygun bir aile atraksiyonu ile başlayın ve girişte yüksekliği kontrol edin.",
        "Erken bir mola, yemek ve kapalı bir atraksiyon veya sakin bir gösteri planlayın.",
        "Aynı park yarısında bir oyun alanını ve yaşa uygun diğer iki atraksiyonu birleştirin.",
        "Çocukların enerjisine izin verin: yorgun bir son yerine öne çıkan bir atraksiyon daha iyidir."
      ],
      "thrill": [
        "Açılışta başlıca hız trenlerine öncelik verin ve tek bir atraksiyon için tüm parkı geçmeyin.",
        "VirtualLine ve Single Rider'i kontrol edin; öğle saatlerini yakın bir alternatif için kullanın.",
        "Canlı bekleme sürelerine göre ikinci hız treni grubunu seçin ve teknik arızaları hesaba katın.",
        "Son turu, bitirmek istediğiniz bölgeye yakın olacak şekilde stratejik olarak planlayın."
      ],
      "shows": [
        "Programı kontrol edin ve ilk gösteriye giderken sakin bir atraksiyon seçin.",
        "Erken bir öğle veya akşam yemeğini kapalı bir gösteri veya tematik bir atraksiyonla birleştirin.",
        "İkinci bir gösteri belirleyin ve ikisi arasında sadece yakın atraksiyonları dahil edin.",
        "Atmosferin, gastronominin ve gereksiz alan değişiklikleri olmadan son bir atraksiyonun keyfini çıkarın."
      ]
    },
    "disclaimer": "Planlama yardımı garanti olmadan sağlanır. Programlar, bekleme süreleri, VirtualLine ve atraksiyonların çalışması önceden haber verilmeden değişebilir.",
    "forecastCta": "Tahmini yoğunluğu kontrol edin"
  },
  "costCalculator": {
    "eyebrow": "Bütçe planlayıcı 2026",
    "title": "Gerçekçi bir maliyet aralığı hesaplayın",
    "intro": "Resmi giriş ücretleri aralıkları artı konaklama tahmininiz. Yemek, ulaşım ve isteğe bağlı ekstra masraflar otomatik toplam dışında bırakılmıştır.",
    "adults": "Yetişkinler 12 yaşından itibaren",
    "children": "4–11 yaş arası çocuklar",
    "days": "Europa-Park",
    "oneDay": "1 gün",
    "twoDays": "2 gün",
    "rulantica": "Rulantica",
    "rulanticaOptions": {
      "none": "Dahil etme",
      "day": "Günlük bilet",
      "evening": "Saat 17'den itibaren akşam bileti",
      "moonlight": "Saat 19'dan itibaren Moonlight"
    },
    "parking": "Europa-Park standart otoparkı",
    "nights": "Geceler",
    "lodgingPerNight": "Gece başına toplam konaklama",
    "calculate": "Tahmini bütçeyi güncelle",
    "resultEyebrow": "Maliyet aralığınız",
    "total": "Tahmini toplam maliyet",
    "rangeConnector": "ila",
    "perPerson": "kişi başına",
    "breakdown": "Döküm",
    "europaParkTickets": "Europa-Park biletleri",
    "rulanticaTickets": "Rulantica biletleri",
    "parkingCost": "Otopark",
    "lodgingCost": "Konaklama",
    "variableNote": "Fiyatlar tarihe bağlıdır; aralık fiyatı garanti etmez.",
    "assumptionNote": "Ayrıca yiyecek, yolculuk ve olası yönetim masraflarını ekleyin.",
    "currency": "EUR"
  },
  "familyFinder": {
    "eyebrow": "Aile filtresi",
    "title": "Atraksiyonları yaşa ve boya göre filtreleyin",
    "intro": "Araç, özellikle küçük ve resmî olarak doğrulanmış bir seçki kullanır. Nihai karar her zaman park personeline aittir.",
    "age": "Çocuğun yaşı",
    "height": "Boy",
    "interest": "İlgi",
    "interests": {
      "all": "Tüm doğrulanmış örnekler",
      "calm": "Sakin",
      "family": "Aile macerası",
      "thrill": "Eylem",
      "indoor": "Kapalı alan"
    },
    "submit": "Uygun örnekleri göster",
    "resultTitle": "Doğrulanmış seçim",
    "resultCount": "Gösterilen atraksiyonlar",
    "eligible": "Şartları karşılıyor",
    "accompanied": "Eşlik eden bir yetişkin gerekli",
    "notYet": "Henüz şartları karşılamıyor",
    "minimum": "Minimum",
    "years": "yıl",
    "centimeters": "cm",
    "indoor": "Kapalı alan",
    "source": "Resmi kaynak",
    "noResults": "Bu filtre için henüz doğrulanmış bir örnek atraksiyon yok.",
    "disclaimer": "Erişimi garanti etmez. Parkta tabela, ölçüm cihazı, sağlık ve güvenlik kuralları ve personel talimatları geçerlidir.",
    "officialFilter": "Tüm atraksiyonları resmî filtrede inceleyin"
  },
  "rulanticaPlanner": {
    "eyebrow": "Birleştirme yardımı",
    "title": "Hangi Rulantica bileti seyahatinize uygun?",
    "intro": "Araç, park günlerini, çocukları, su önceliğini ve enerji seviyesini değerlendirir. Sonrasında resmi olarak fiyatları ve uygunluğu kontrol etmelisiniz.",
    "parkDays": "Europa-Park günleri",
    "parkDayOptions": [
      "1 park günü",
      "2 park günü",
      "3 gün veya daha fazla"
    ],
    "children": "Gruptaki çocuklar",
    "childOptions": [
      "Çocuksuz",
      "8 yaşın altındaki çocuklar",
      "Daha büyük çocuklar/ergenler"
    ],
    "waterPriority": "Rulantica'nın önemi",
    "priorityOptions": [
      "Sadece denemek",
      "Önemli tamamlayıcı",
      "Ana hedef"
    ],
    "energy": "İstenen tempo",
    "energyOptions": [
      "Sakin",
      "Dengeli",
      "Yoğun program"
    ],
    "submit": "Giriş türünü değerlendirin",
    "resultLabel": "Planlama önerisi",
    "recommendations": {
      "day": {
        "title": "Rulantica'da tam gün",
        "text": "Küçük çocuklarla veya su öncelikliyse, ayrı bir gün molalar, giyinme ve çeşitli alanları ziyaret etmek için yeterli zaman bırakır."
      },
      "evening": {
        "title": "Ek seçenek olarak akşam bileti",
        "text": "Normal bir tempo ve net bir seçimle uyumludur; ancak Europa-Park'tan sonra gerçek bir mola ve geçiş süresi ayırın."
      },
      "moonlight": {
        "title": "Kısa bir ziyaret için Moonlight",
        "text": "Üç saat, tam ilk ziyaret yerine daha deneyimli, enerjik ve az önceliği olan ziyaretçilere daha uygundur."
      },
      "separate": {
        "title": "Rulantica'yı ayrı planlayın",
        "text": "Daha sakin bir ritim veya daha uzun bir gezi ile bağımsız bir blok, tam bir park gününden sonra gitmekten daha güvenlidir."
      }
    },
    "checklistTitle": "Ne götürmeli ve kontrol edilmeli",
    "checklist": [
      "Günlük ziyaretçiler için kendi havlu",
      "Mayo ve kuru yedek kıyafet",
      "Mevcut açılış ve bakım saatleri",
      "İstenilen su kaydıraklarının yaş ve boy kuralları",
      "Rezervasyon, giriş ve dolap seçeneği"
    ],
    "officialNote": "Resmî sıkça sorulan sorular, erişim, kıyafet, havlular, bebek arabaları ve dolaplar için referanstır.",
    "officialCta": "Rulantica sıkça sorulan sorularını aç"
  },
  "stayComparator": {
    "eyebrow": "Konaklama karşılaştırıcısı",
    "title": "Seyahatinize hangi konaklama türü uyar?",
    "intro": "Belgelenmiş özelliklere göre sekiz konaklama türünü karşılaştırın. Arama motoru, doğrulanmamış sıralama veya fiyatları göstermez: aramanızı daraltmanıza yardımcı olur.",
    "filtersLabel": "Konaklamaları filtrele",
    "scenarioLabel": "Senin için özellikle önemli olan nedir?",
    "allScenarios": "Tüm seyahat durumları",
    "prioritiesLabel": "Ek özellikler",
    "priorities": {
      "operatorGuestBenefits": "Resort misafiri avantajları",
      "selfCatering": "Mutfaklı konaklama",
      "ownSleepingUnitRequired": "Kendi uyku ekipmanı",
      "groupFormats": "Gruplar için uygun",
      "walkingAccess": "Parka yürüyerek ulaşım",
      "shuttleOrTransit": "Transfer veya toplu taşıma"
    },
    "reset": "Filtreleri sıfırla",
    "resultsLabel": "Karşılaştırılabilir konaklama türleri",
    "resultSingular": "konaklama türü",
    "resultPlural": "konaklama türleri",
    "operatorRelation": {
      "resort_operated": "Europa-Park Resort tarafından işletilir",
      "independent": "Bağımsız tesis"
    },
    "states": {
      "verified": "Belgelendi",
      "available_for_this_type": "Bu tür için mevcut",
      "not_applicable": "Uygun değil",
      "varies_by_property": "Konaklamaya göre değişir",
      "must_verify": "Rezervasyon yapmadan önce kontrol edin"
    },
    "verifyTitle": "Rezervasyon yapmadan önce neyi kontrol etmelisiniz",
    "source": "Kaynağı aç",
    "checkedAt": "Gözden geçirildiği tarih",
    "emptyTitle": "Hiçbir konaklama türü tüm filtreleri karşılamıyor",
    "emptyText": "Bir özelliği kaldırın veya tüm seyahat durumlarını tekrar seçin. Boş bir sonuç belirli tesisler hakkında hiçbir şey söylemez.",
    "priceNoteTitle": "Neden otel fiyatlarını göstermiyoruz",
    "priceNoteText": "Fiyatlar tarihe, doluluğa, ücrete ve hizmetlere göre değişir. Önce uygun türü karşılaştırın ve ardından nihai fiyatı doğrudan sağlayıcıdan onaylayın.",
    "notRanking": "Sıra tarafsızdır: kalite değerlendirmesi veya ücretli bir tavsiye anlamına gelmez.",
    "noJs": "JavaScript olmadan tüm konaklama türleri ve kontrol listeleri görünür; yalnızca etkileşimli filtreler eksiktir.",
    "scenarioLabels": {
      "operator-benefits-priority": "Erken erişimi ve tesis içi ulaşımı önceliklendirin",
      "park-and-rulantica-without-car": "Europa-Park ve Rulantica'yı kendi aracınız olmadan birleştirin",
      "own-motorhome-or-caravan": "Kendi motokaravanınız veya çekme karavanınızla seyahat edin",
      "own-tent": "Kendi çadırınızda uyuyun",
      "large-group-themed-stay": "Aile, dernek veya grup için temalı konaklama",
      "self-catering-filter": "Seçim kriteri olarak mutfak bulunması",
      "walkability-filter": "Ana girişe yürüyüş mesafesine göre filtrele"
    },
    "typeContent": {
      "official-themed-hotel": {
        "label": "Europa-Park temalı otel",
        "definition": "Resort tarafından işletilen altı adet 4 yıldızlı (superior) temalı otelden biri.",
        "mustVerify": [
          "Seyahatin belirli tarihlerinde mevcut avantajlar",
          "Erken giriş sırasında hangi atraksiyonların gerçekten açık olduğu",
          "Oda doluluğu ve erişilebilirlik",
          "Biletlerin seçilen pakete dahil olup olmadığı veya ayrı olarak satın alınıp alınmadığı"
        ]
      },
      "riverside-western-lodge": {
        "label": "Riverside Western Lodge",
        "definition": "Silver Lake City odalarında konaklama, misafirler için kendi avantaj seti ile birlikte.",
        "mustVerify": [
          "Rust otobüsünün geçerli saatleri",
          "Seyahatin belirli tarihlerinde mevcut avantajlar",
          "Oda doluluğu ve erişilebilirlik",
          "Silver Lake City'deki etkinliklerden kaynaklanabilecek gürültü dönemleri"
        ]
      },
      "tipi-town": {
        "label": "Tipi Town",
        "definition": "Tipilerde, üstü kapalı vagonlarda, ahşap kulübe odalarında ve Western Houses'ta gruplar ve aileler için temalı konaklama.",
        "mustVerify": [
          "Seçilen kategorinin banyo ve yatak odası düzeni",
          "Kahvaltının zorunlu olup olmadığı veya eklenip eklenemeyeceği",
          "Belirli seyahat tarihlerinde mevcut avantajlar",
          "etkinlikler nedeniyle olası gürültü dönemleri",
          "ranza uzunluğunun konuklar için uygun olup olmadığı"
        ]
      },
      "official-caravaning": {
        "label": "Europa-Park Karavaning",
        "definition": "Silver Lake City'de motokaravanlar ve çekme karavanlar için parseller.",
        "mustVerify": [
          "araç boyutları ve uygun parsel kategorisi",
          "belirli rezervasyon için elektrik ve su koşulları",
          "geliş, dinlenme ve çıkış saatleri",
          "mevcut avantajlar ve Rust otobüs saatleri"
        ]
      },
      "official-tent-camping": {
        "label": "Europa-Park Kamp",
        "definition": "Silver Lake City'de kendi çadırı olan misafirler için kamp alanı.",
        "mustVerify": [
          "Çadırlar ve parseller için kurallar",
          "Elektrik ihtiyaçları ve bağlantı koşulları",
          "Sıhhi tesisler ve kahvaltı seçenekleri",
          "Hava durumu, dinlenme saatleri ve mevcut misafir avantajları"
        ]
      },
      "independent-hotel-or-guesthouse-rust": {
        "label": "Rust'ta bağımsız otel veya pansiyon",
        "definition": "Rust belediyesi içinde bağımsız bir tesisin konaklaması.",
        "mustVerify": [
          "Mevcut faaliyet ve rezervasyon durumu",
          "İhtiyaç duyulan girişe giden gerçek yaya güzergâhı",
          "Kahvaltı, otopark, iptal ve erişilebilirlik",
          "tesis otellerinin avantajlarının geçerli olduğunu varsaymamak"
        ]
      },
      "independent-holiday-apartment-rust": {
        "label": "Rust'ta bağımsız tatil dairesi",
        "definition": "Rust belediyesi tarafından tatil dairesi olarak sınıflandırılmış bağımsız konaklama.",
        "mustVerify": [
          "yalnızca kategoriden değil, gerçek mutfak ve yemek odası ekipmanı",
          "ihtiyaç duyulan girişe giden gerçek yaya güzergâhı",
          "minimum konaklama süresi, son temizlik, otopark ve iptal",
          "mevcut kayıt ve müsaitlik"
        ]
      },
      "accommodation-nearby-municipalities": {
        "label": "Yakındaki bir belediyede konaklama",
        "definition": "Rust dışında, Europa-Park Erlebnisregion bölgesindeki bir belediyede bağımsız konaklama.",
        "mustVerify": [
          "Haftanın ilgili günündeki ve park kapanışındaki ulaşım bağlantısı",
          "son dönüş servisi ve aktarmalar",
          "gidilecek yerde ve konaklama tesisinde park imkânı",
          "güncel faaliyet ve rezervasyon durumu"
        ]
      }
    }
  },
  "restaurantFinder": {
    "eyebrow": "Doğrulanmış rehber",
    "title": "Rust'taki küçük restoranları tarafsız biçimde karşılaştırın",
    "intro": "Editoryal olarak incelenmiş sekiz kayıtta arama yapın. Yalnızca belgelenmiş özellikleri gösteriyoruz; kalite, fiyat seviyesi veya masa müsaitliği hakkında iddiada bulunmuyoruz.",
    "filtersLabel": "Restoranları filtrele",
    "searchLabel": "Ad veya adres",
    "searchPlaceholder": "Örneğin, Adler veya Fischerstraße",
    "statusLabel": "Doğrulama durumu",
    "allStatuses": "Tüm durumlar",
    "statuses": {
      "first_party_verified": "Tesis kaynağı ile belgelenmiş",
      "public_directory_verified": "Belediye rehberinde belgelenmiş",
      "license_page_verified": "Lisans sayfası ile belgelenmiş",
      "needs_reverification": "Yeni bir kontrol gerekli"
    },
    "timeLabel": "Belgelendirilmiş saat",
    "allTimes": "Tüm belgelenmiş saatler",
    "timeSlots": {
      "breakfast": "Kahvaltı",
      "evening": "Akşam yemeği servisi"
    },
    "distanceLabel": "Belgelendirilmiş mesafe",
    "allDistances": "Tüm belgelenmiş mesafeler",
    "distanceOptions": [
      {
        "maxMetres": 500,
        "label": "500 m'ye kadar"
      },
      {
        "maxMetres": 1000,
        "label": "1 km'ye kadar"
      },
      {
        "maxMetres": 2000,
        "label": "2 km'ye kadar"
      }
    ],
    "needsLabel": "Belgelendirilmiş ihtiyaçlar",
    "familyFeatures": {
      "kids_menu": "Bahsedilen çocuk menüsü"
    },
    "dietFeatures": {
      "vegetarian_evidence": "Belgelendirilmiş vejetaryen seçenekler",
      "vegan_evidence": "Belgelendirilmiş vegan seçenekler",
      "gluten_free_evidence": "Belgelendirilmiş glütensiz seçenekler"
    },
    "reset": "Filtreleri sıfırla",
    "resultsLabel": "İncelenmiş kayıtlar",
    "resultSingular": "restoran",
    "resultPlural": "restoranlar",
    "noJs": "JavaScript olmadan tüm kayıtlar, kaynaklar ve belirsizlikler okunabilir; yalnızca arama ve filtreler eksiktir.",
    "emptyTitle": "Bu filtrelerle eşleşen kayıt yok",
    "emptyText": "Bir filtre kaldır. Sonuçların olmaması, özelliğin henüz yeterince belgelenmediği anlamına da gelebilir.",
    "serviceEvidence": "Belgelenmiş hizmet",
    "cuisineEvidence": "Belgelendirilmiş mutfak türü",
    "filterEvidence": "Filtre kanıtı",
    "evidenceCheckedAt": "Filtre kanıtının kontrol tarihi",
    "source": "Birincil kaynak",
    "operatorWebsite": "Tesisin web sitesi",
    "corroboratingSource": "Ek kaynak",
    "uncertaintyTitle": "Gitmeden önce kontrol edilmesi gerekenler",
    "verificationNote": "Doğrulama notu",
    "checkedAt": "Kaydın incelendiği tarih",
    "reviewDue": "Gözden geçirme tarihi geçmiş",
    "notRecommendation": "Tavsiye değil",
    "notRecommendationTitle": "Nötr rehber, en iyiler listesi değil",
    "notRecommendationText": "Dahil edilme ve sıralama bir kalite değerlendirmesi değildir. Saatleri, menüyü, alerjenleri ve rezervasyonu doğrudan işletmeyle doğrulayın.",
    "unavailableEvidenceTitle": "Bilerek atladığımız filtreler",
    "unavailableEvidence": {
      "time": "Saatler hâlâ yeterince tutarlı bir şekilde belgelenmemiş.",
      "distance": "Mesafeler hâlâ tutarlı bir rota ile ölçülmemiş.",
      "family": "Aileye uygun özellikler hâlâ yeterince belgelenmemiş.",
      "diet": "Vejetaryen, vegan ve glutensiz seçenekler hâlâ yeterince güvenilir bir şekilde kayıtlı değil."
    },
    "entryContent": {
      "gasthaus-adler-rust": {
        "cuisineEvidence": [
          "Geleneksel ev yapımı mutfak"
        ],
        "serviceEvidence": [
          "Tesise ait web sitesine göre akşam yemeği servisi"
        ],
        "verificationNote": "İşletmenin web sitesi ve yasal bilgileri erişilebilirdi; adres, iletişim, mutfak türü ve inceleme tarihindeki güncel çalışma bilgilerini gösteriyordu.",
        "uncertainties": [
          "Özel çalışma saatleri ve işletme tatilleri tarihe bağlıdır.",
          "Rezervasyon uygunluğu kontrol edilmedi."
        ]
      },
      "hardys-rust": {
        "cuisineEvidence": [
          "Bölgesel ve uluslararası yemekler",
          "İşletmeye göre burger, kaburga, makarna ve biftek"
        ],
        "serviceEvidence": [
          "Kahvaltı tesisin web sitesine göre",
          "Akşam yemeği servisi tesisin web sitesine göre"
        ],
        "verificationNote": "Tesisin web sitesi erişilebilirdi ve adres, yemek türü ve kahvaltı teklifi belirtiliyordu.",
        "uncertainties": [
          "Web sitesinin canlı açılış durumu son dakikada değişebilir.",
          "Kendi tanıtımları ve eklenen yorumlar kalite kanıtı olarak kullanılmadı."
        ]
      },
      "casa-rustica-rust": {
        "cuisineEvidence": [
          "İtalyan mutfağı"
        ],
        "serviceEvidence": [
          "Akşam yemeği servisi belediye rehberine göre"
        ],
        "verificationNote": "Tesisin web sitesi faaliyeti, adresi ve İtalyan restoranını doğruluyor; belediye rehberi güncel çalışma saatleri için ek bilgi sağlıyor.",
        "uncertainties": [
          "Gitmeden önce saatleri tesisin web sitesinden veya telefonla doğrulayın.",
          "Tesisin belirttiği parka yürüme mesafesi bağımsız olarak ölçülmedi."
        ]
      },
      "hotel-restaurant-mythos": {
        "cuisineEvidence": [
          "Yunan ve uluslararası mutfak"
        ],
        "serviceEvidence": [
          "Çocuk menüsü tesisin web sitesine göre"
        ],
        "verificationNote": "Tesisin web sitesi erişilebilirdi ve adresi, mutfak türünü ve rezervasyon için iletişimi doğruladı.",
        "uncertainties": [
          "Web sitesinin okunabilir içeriğinde düzenli haftalık çalışma saatleri yer almıyor.",
          "Masa müsaitliği kontrol edilmedi."
        ]
      },
      "kaiserstuehler-hof-rust": {
        "cuisineEvidence": [
          "Baden mutfağı",
          "Bölgesel yemekler"
        ],
        "serviceEvidence": [
          "Tesisin web sitesine göre akşam yemeği servisi"
        ],
        "verificationNote": "Tesisin web sitesi erişilebilirdi ve adresi, Baden mutfak profili ve güncel haftalık saatleri gösteriyordu.",
        "uncertainties": [
          "Gitmeden önce işletme tatillerini ve haftalık kapalı günü yeniden kontrol edin.",
          "Doğrudan sormadan alerjiler için uygun olduğunu iddia etmiyoruz."
        ]
      },
      "restaurant-fenix-rust": {
        "cuisineEvidence": [
          "Birincil kaynak mutfak türünü açıkça tanımlamıyor"
        ],
        "serviceEvidence": [
          "Tesisin web sitesine göre akşam yemeği servisi"
        ],
        "verificationNote": "Kuruluşun web sitesi ve belediye kaydı, faaliyeti, adresi ve iletişimi doğrulamaktadır. Reklam iddiaları kullanılmamıştır.",
        "uncertainties": [
          "Editoryal olarak sınıflandırmadan önce mevcut menüdeki mutfak türünü manuel olarak kontrol edin.",
          "Kuruluşun web sitesi, harici platformlarda gösterilen saatlerden farklı saatler göstermektedir; sadece kuruluşun verilerini kullanın."
        ]
      },
      "la-terrassa-rust": {
        "cuisineEvidence": [
          "Belediye rehberi mutfak türünü belirtmemektedir."
        ],
        "serviceEvidence": [
          "Belediye rehberine göre teras"
        ],
        "verificationNote": "Restoran şu anda belediye rehberinde yer almaktadır; bağlantılı web sitesi esas olarak pansiyonu tanımlamaktadır ve restoranla ilgili detayları doğrulamamaktadır.",
        "uncertainties": [
          "Faaliyet durumunu, mutfak türünü ve çalışma saatlerini doğrudan doğrulayın.",
          "Doğrudan bir doğrulama alıncaya kadar bunu editoryal olarak kontrol edilmiş bir restoran olarak öne çıkarmayın."
        ]
      },
      "my-denis-rust": {
        "cuisineEvidence": [
          "Belediye rehberi mutfak türünü belirtmiyor."
        ],
        "serviceEvidence": [
          "Belediye rehberine göre teslimat."
        ],
        "verificationNote": "Sadece belediye rehberinde görünüyor; inceleme tarihinde güvenilir kendi web sitesi bulunamadı.",
        "uncertainties": [
          "Faaliyet durumunu, iletişim bilgilerini, mutfak türünü ve çalışma saatlerini doğrudan doğrulayın.",
          "Doğrudan bir kaynak doğrulanana kadar kullanıcı önerileri veya sıralamalarına dahil etmeyin."
        ]
      }
    }
  },
  "resortPassTool": {
    "eyebrow": "ResortPass seçim desteği",
    "title": "Durumu, avantajları ve gerçek maliyeti aynı anda kontrol edin",
    "intro": "Canlı durum, satın alınıp alınamayacağı sorusuna cevap verir. Daha sonra karşılaştırma ve hesap makinesi, günlük girişler, Silver ve Gold arasında karar vermeye yardımcı olur.",
    "statusTitle": "Mevcut satış durumu",
    "statusChecking": "Durum kontrol ediliyor…",
    "statusAvailable": "Şu anda resmi olarak mevcut",
    "statusUnavailable": "Şu anda mevcut değil",
    "statusUnknown": "Şu anda durum belirsiz",
    "statusError": "Canlı durum yüklenemedi",
    "lastChecked": "Son kontrol",
    "comparisonTitle": "Bir bakışta Silver ve Gold",
    "feature": "Özellik",
    "silver": "Silver",
    "gold": "Gold",
    "adultPrice": "Yetişkin fiyatı",
    "concessionPrice": "4–11 yaş arası çocuklar / 60 yaş ve üzeri kişiler",
    "visitDays": "Ziyaret günleri",
    "visitDaysSilver": "Belirlenmiş ve ilan edilmiş ziyaret günleri",
    "visitDaysGold": "Mevcut koşullara göre daha fazla esneklik",
    "rulanticaBenefit": "Rulantica",
    "rulanticaSilver": "Standart hizmet olarak dahil değil",
    "rulanticaGold": "Mevcut koşullara göre iki adet günlük bilet",
    "flexibility": "Planlama profili",
    "flexibilitySilver": "Önceden planlayabileceğin tarihler için",
    "flexibilityGold": "Daha sık veya ani ziyaretler için",
    adults: 'Yetişkinler (12–59 yaş)',
    silverDays: 'Silver tüm tarihler için geçerli mi?',
    unverified: 'Henüz kontrol edilmedi',
    yes: 'Evet',
    no: 'Hayır',
    invalid: 'Geçersiz değer. İşaretli alanı düzeltin.',
    threshold: 'Günlük biletlere göre avantajın başladığı ziyaret numarası',
    difference: 'Sonraki uygun fiyatla fark',
    noOffer: 'Uygun bir kartın satışta olduğu doğrulanmadı. Tarihleri mağazadan kontrol edin.',
    checkSilver: 'Silver günlerini kontrol et',
    example: 'Ayrı günlük biletlerle 1 kişilik örnek',
    resetField: 'Bağlantıdaki seçimi kontrol edin. Şu alan için örnek değere dönüldü',
    "calculatorTitle": 'Günlük bilet mi, yıllık kart mı?',
    "calculatorIntro": "Son belgelenen kart fiyatlarını seçtiğiniz Europa-Park ve Rulantica günlük ziyaret sayısıyla karşılaştırın.",
    "visitsLabel": "Europa-Park ziyaretleri",
    "rulanticaVisitsLabel": "Rulantica günübirlik ziyaretleri",
    "priceScenarioLabel": "Günlük bilet fiyat senaryosu",
    "lowerPriceScenario": "Belirlenen aralığın alt sınırı",
    "upperPriceScenario": "Belirlenen aralığın üst sınırı",
    "calculate": "Karşılaştırmayı güncelle",
    "dayTicketsCost": "Bireysel günlük biletler",
    "silverCost": "Rulantica için Silver ve ek biletler",
    "goldCost": "İki adet Rulantica günlük bileti dahil Gold",
    "lowestCost": "Hesaplanan minimum tutar",
    "estimateDisclaimer": 'Bir yıllık geçerlilik süresinde eşit sayıda ayrı ziyaret yapan tüm grup için tahmin. Otopark, çok günlük biletler ve indirimler hariçtir. Rezervasyon zorunludur. Seçilen tarihlerde fiyat ve kontenjan bilinmiyor.',
    "linksTitle": "Bir sonraki soruyu doğrudan netleştirin",
    "compareLink": "Silver ile Gold'u karşılaştırın",
    "pricesLink": "ResortPass fiyatlarını kontrol edin",
    "reservationLink": "Rezervasyonu anlayın",
    "rulanticaLink": "ResortPass ve Rulantica"
  }
} satisfies PlanningLocalePack;
