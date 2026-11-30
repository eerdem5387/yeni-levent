import { LegalPage } from "@/components/site/LegalPage";

export const metadata = {
  title: "Uygulama Desteği",
  description: "Levent Yönetim mobil uygulaması destek sayfası.",
};

export default function AppSupportPage() {
  return (
    <LegalPage
      current="/uygulama-destek"
      eyebrow="Destek"
      title="Levent Yönetim Uygulama Desteği"
      description="Giriş, şifre, bildirim ve hesap konularında yardım."
      sections={[
        {
          title: "Giriş",
          paragraphs: [
            "Personel kendi TC kimlik numarasıyla, veli ise öğrencinin TC kimlik numarasıyla giriş yapar. Hesaplar okul tarafından açılır.",
          ],
        },
        {
          title: "Şifremi unuttum",
          paragraphs: [
            "Okul idaresine başvurun. Kimliğiniz doğrulandıktan sonra size geçici bir şifre verilir; girişten sonra kendi şifrenizi belirlersiniz. Art arda 10 hatalı denemeden sonra giriş 15 dakika durdurulur.",
          ],
        },
        {
          title: "Bildirim gelmiyor",
          paragraphs: ["Cihazınızın ayarlarından Levent Yönetim için bildirimlerin açık olduğunu kontrol edin."],
        },
        {
          title: "Hesabımı kapatmak istiyorum",
          paragraphs: [
            "Uygulamada menüden Hesap bölümünü açıp “Hesabı kapat” seçeneğini kullanın. Yeniden açmak için okul idaresine başvurun.",
          ],
        },
        {
          title: "Sorun bildirme",
          paragraphs: [
            "Telefon modelinizi, uygulama sürümünü ve yaşadığınız sorunu aşağıdaki iletişim bilgilerinden bize iletin. Mesajınıza şifrenizi veya TC kimlik numaranızı yazmayın.",
          ],
        },
      ]}
    />
  );
}
