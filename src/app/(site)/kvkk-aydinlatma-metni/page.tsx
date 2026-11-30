import { LegalPage } from "@/components/site/LegalPage";

export const metadata = {
  title: "KVKK Aydınlatma Metni",
  description: "6698 sayılı Kanun kapsamında Levent Koleji kişisel veri aydınlatma metni.",
};

export default function KvkkPage() {
  return (
    <LegalPage
      current="/kvkk-aydinlatma-metni"
      eyebrow="KVKK"
      title="KVKK Aydınlatma Metni"
      description="6698 sayılı Kişisel Verilerin Korunması Kanunu'nun 10. maddesi uyarınca bilgilendirme."
      updatedAt="30 Kasım 2026"
      sections={[
        {
          title: "Veri sorumlusu",
          paragraphs: [
            "Kişisel verileriniz, veri sorumlusu sıfatıyla Levent Koleji tarafından aşağıda açıklanan kapsamda işlenir.",
          ],
        },
        {
          title: "İşlenen veriler",
          items: [
            "Kimlik ve iletişim: ad soyad, TC kimlik numarası, doğum tarihi, telefon, e-posta, adres.",
            "Öğrenci işlemleri: sınıf, yoklama, ödev, sınav, kulüp, etkinlik, görüş ve görüşme kayıtları.",
            "Veli ve sözleşme: meslek, kayıt ve ücret bilgileri.",
            "Özlük: görev, branş, ders programı, nöbet ve izin kayıtları.",
            "Sağlık: yalnızca izin talebinde veya öğrenci kaydında paylaşılırsa.",
            "İletişim içeriği ve görsel kayıtlar: sistem içi mesajlar, eklenen fotoğraf ve belgeler.",
            "İşlem güvenliği: giriş zamanı, hatalı giriş sayısı, cihaz bildirim kimliği ve uygulama sürümü.",
          ],
        },
        {
          title: "İşleme amaçları",
          items: [
            "Eğitim öğretim ve rehberlik faaliyetlerinin yürütülmesi.",
            "Kayıt, kayıt yenileme, sözleşme ve finans işlemlerinin yürütülmesi.",
            "Personel işlerinin ve izin süreçlerinin yönetilmesi.",
            "Veli, öğrenci ve personel ile iletişimin sağlanması.",
            "Bilgi güvenliğinin sağlanması ve yasal yükümlülüklerin yerine getirilmesi.",
          ],
        },
        {
          title: "Toplama yöntemi ve hukuki sebep",
          paragraphs: [
            "Veriler; kayıt ve başvuru formları, sözleşmeler, okul yönetim sistemi, mobil uygulama ve yüz yüze görüşmeler yoluyla elektronik veya fiziki ortamda toplanır.",
            "Veriler Kanun'un 5. maddesindeki; kanunlarda öngörülme, sözleşmenin kurulması veya ifası, hukuki yükümlülüğün yerine getirilmesi, bir hakkın tesisi, kullanılması veya korunması ve temel haklara zarar vermemek kaydıyla meşru menfaat sebeplerine dayanılarak işlenir. Özel nitelikli veriler 6. maddedeki şartlara uygun olarak, gerektiğinde açık rıza alınarak işlenir.",
          ],
        },
        {
          title: "Aktarım",
          paragraphs: [
            "Veriler, amaçla sınırlı olarak yetkili kamu kurumlarına (Millî Eğitim Bakanlığı dahil) ve sistemin çalışması için hizmet alınan barındırma, veri tabanı, mesajlaşma ve bildirim sağlayıcılarına (Vercel, Neon, Pusher, Expo, Apple, Google) aktarılabilir. Bu sağlayıcıların sunucuları yurt dışında bulunabilir; yurt dışına aktarım Kanun'un 9. maddesi kapsamında yapılır.",
          ],
        },
        {
          title: "Saklama süresi",
          paragraphs: [
            "Veriler, ilgili mevzuatta öngörülen veya işlendikleri amaç için gerekli olan süre kadar saklanır; sürenin sonunda silinir, yok edilir veya anonim hale getirilir.",
          ],
        },
        {
          title: "Haklarınız",
          paragraphs: ["Kanun'un 11. maddesi uyarınca;"],
          items: [
            "kişisel verinizin işlenip işlenmediğini öğrenme ve işlenmişse bilgi isteme,",
            "işlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme,",
            "yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,",
            "eksik veya yanlış işlenmişse düzeltilmesini isteme,",
            "Kanun'da öngörülen şartlarla silinmesini veya yok edilmesini isteme,",
            "düzeltme ve silme işlemlerinin aktarılan üçüncü kişilere bildirilmesini isteme,",
            "yalnızca otomatik sistemlerle analiz sonucu aleyhinize çıkan sonuca itiraz etme,",
            "kanuna aykırı işleme nedeniyle zarara uğrarsanız zararın giderilmesini talep etme",
          ],
        },
        {
          title: "Başvuru",
          paragraphs: [
            "Yukarıdaki haklara sahipsiniz. Talebinizi kimliğinizi doğrulayan bilgilerle birlikte aşağıdaki adrese yazılı olarak veya e-posta ile iletebilirsiniz. Öğrenciler adına başvuruyu velisi yapar. Başvurular en geç otuz gün içinde sonuçlandırılır.",
          ],
        },
      ]}
    />
  );
}
