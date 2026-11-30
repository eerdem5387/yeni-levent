import { LegalPage } from "@/components/site/LegalPage";

export const metadata = {
  title: "Gizlilik Politikası",
  description: "Levent Yönetim mobil uygulaması ve okul yönetim sistemi gizlilik politikası.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      current="/gizlilik-politikasi"
      eyebrow="Gizlilik"
      title="Gizlilik Politikası"
      description="Levent Yönetim mobil uygulaması ve okul yönetim sistemi hangi bilgileri, neden kullanır."
      updatedAt="30 Kasım 2026"
      sections={[
        {
          title: "Kapsam",
          paragraphs: [
            "Bu politika, Levent Koleji personelinin ve velilerinin kullandığı Levent Yönetim mobil uygulamasını (iOS ve Android) ve yonetim.leventokullari.com adresindeki okul yönetim sistemini kapsar. Hesaplar okul tarafından açılır; uygulamada herkese açık üyelik yoktur.",
          ],
        },
        {
          title: "Kullanılan bilgiler",
          items: [
            "Personel: ad soyad, TC kimlik numarası, iletişim bilgileri, görev, ders programı, nöbet, izin ve görüşme kayıtları. İzin talebinde paylaşılırsa sağlıkla ilgili bilgiler.",
            "Öğrenci: ad soyad, TC kimlik numarası, doğum tarihi, adres, sınıf, yoklama, ödev, sınav, kulüp, etkinlik, görüş ve kayıt bilgileri.",
            "Veli: ad soyad, TC kimlik numarası, telefon, adres, meslek, görüşme ve kayıt sözleşmesi bilgileri.",
            "Uygulama içinde yazılan mesajlar ile eklenen fotoğraf ve belgeler.",
            "Bildirim gönderebilmek için cihazın bildirim kimliği, işletim sistemi türü ve uygulama sürümü. Güvenlik için giriş zamanı ve hatalı giriş denemesi sayısı.",
          ],
        },
        {
          title: "Cihaz izinleri",
          items: [
            "Kamera ve fotoğraflar: yalnızca siz fotoğraf veya belge eklerken kullanılır.",
            "Bildirimler: okul duyuruları, mesajlar ve onay bekleyen işler için istenir; cihaz ayarlarından kapatılabilir.",
            "Oturum bilgisi, cihazın güvenli depolama alanında saklanır.",
            "Uygulama konum, mikrofon ve rehber izni istemez.",
          ],
        },
        {
          title: "Kullanım amacı",
          paragraphs: [
            "Bilgiler; eğitim öğretim faaliyetlerini yürütmek, kayıt ve personel işlemlerini yapmak, okul içi iletişimi sağlamak ve sistemin güvenliğini korumak için kullanılır. Reklam gösterilmez, kullanıcılar başka uygulama ve sitelerde izlenmez, kişisel veriler satılmaz.",
          ],
        },
        {
          title: "Hizmet sağlayıcılar",
          paragraphs: [
            "Sistemin çalışması için aşağıdaki hizmetler kullanılır. Bu sağlayıcıların sunucuları yurt dışında bulunabilir; veri tabanı sunucusu Amerika Birleşik Devletleri'ndedir.",
          ],
          items: [
            "Vercel: uygulama sunucusu ve dosya barındırma.",
            "Neon: veri tabanı.",
            "Pusher: anlık mesajlaşma.",
            "Expo, Apple ve Google: mobil bildirimlerin iletilmesi.",
          ],
        },
        {
          title: "Güvenlik",
          paragraphs: [
            "Bağlantılar şifrelidir, şifreler geri döndürülemez biçimde saklanır ve kayıtlara erişim kullanıcının görev ve yetkisine göre sınırlandırılır. Mesajlara ve etkinliklere eklenen dosyalar, yalnızca bağlantısını bilenlerin açabileceği adreslerde tutulur. Art arda hatalı girişte hesaba giriş geçici olarak durdurulur.",
          ],
        },
        {
          title: "Saklama ve hesabın kapatılması",
          paragraphs: [
            "Hesabınızı uygulamadaki Hesap bölümünden kapatabilirsiniz. Hesap kapatıldığında giriş durur; okulun mevzuat gereği tutmak zorunda olduğu öğrenci ve personel kayıtları yasal süreleri boyunca saklanır. Diğer verilerin silinmesini aşağıdaki iletişim adresinden isteyebilirsiniz.",
          ],
        },
        {
          title: "Çocukların gizliliği",
          paragraphs: [
            "Uygulama öğrencilerin kullanımı için tasarlanmamıştır; öğrencilere hesap açılmaz. Öğrenci bilgilerine yetkili okul personeli, öğrencinin velisi ve okulun görevlendirdiği kişiler (örneğin yalnızca etkinlik kayıtlarını gören IB izleyicileri) erişir.",
          ],
        },
        {
          title: "Haklarınız ve değişiklikler",
          paragraphs: [
            "Kişisel verilerinizle ilgili haklarınız KVKK Aydınlatma Metni'nde açıklanmıştır. Politika değiştiğinde güncel metin bu sayfada yayımlanır.",
          ],
        },
      ]}
    />
  );
}
