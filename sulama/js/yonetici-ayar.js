/* yonetici-ayar.js — Yönetici girişi tek ayar dosyası. HERKESE AÇIKTIR: sır, şifre, anahtar veya fiyat içermez.

   Nasıl değiştirilir?
   • anahtarKelime : Adresin sonuna ?<anahtarKelime> yazılınca yalnız "Yönetici girişi" düğmesi görünür. Güvenlik değildir (bu dosya
                     herkese açıktır); düğmeyi gizli tutmak içindir. Değiştirirseniz yeni kelimeyi adrese yazın.
   • izinliHesap   : Yönetici olarak girebilecek tek Google hesabı. Asıl koruma Google OAuth ekranındaki "Test kullanıcıları"
                     listesidir (Google Cloud Console → OAuth consent screen → Test users); burada yalnız ek bir kontrol yapılır.
   • googleClientId: Google Cloud Console → Credentials → OAuth client ID (Web application) kimliği, "....apps.googleusercontent.com".
                     Bu kimlik gizli değildir; boş bırakılırsa giriş düğmesi "Google istemci kimliği girilmemiş" der.
   • araclar       : Her araç için Drive'daki özel JSON dosyasının adı. Yeni bir araç (ör. elektrik teklifi) eklemek için aynı biçimde
                     bir satır ekleyin ve o aracın sayfasında js/bircan-yonetici.js ile kendi yapıştırıcı dosyasını yükleyin.
   Bu dosyayı hem ofis kopyasında (sulama\js) hem site kopyasında (Bircan-v4\sulama\js) güncelleyin, ?v= sürümünü artırın. */
window.BIRCAN_YONETICI_AYAR = {
  anahtarKelime: 'bircanadmin',
  izinliHesap: 'bircannelektrik@gmail.com',
  googleClientId: '943793528163-6ga9n1mgk9l9jq9gejdq2o2pv9j9lv85.apps.googleusercontent.com',
  araclar: {
    sulama: { driveDosyasi: 'bircan-sulama-firma-verisi.json' }
  }
};
