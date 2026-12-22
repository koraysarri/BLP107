let sorular = [];

// Açılış ekranında seçilen ayarlar
const ayar = { karistir: false, sure: 0, kaydet: true };

let sira = 0;
let puan = 0;
let kalan = 0;
let sayac = null;

// .txt metnini ayrıştırıp { soru, siklar, dogru } dizisine çevirir
function txtAyristir(metin) {
  const bloklar = metin
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n\s*\n+/);

  const liste = [];

  for (const blok of bloklar) {
    const satirlar = blok
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    if (satirlar.length < 3) continue;

    let soru = '';
    const siklar = [];
    let dogruHam = '';

    for (const satir of satirlar) {
      if (/^S\s*:/i.test(satir)) {
        soru = satir.replace(/^S\s*:\s*/i, '').trim();
      } else if (/^[A-D]\s*:/i.test(satir)) {
        siklar.push(satir.replace(/^[A-D]\s*:\s*/i, '').trim());
      } else if (/^(DOGRU|DOĞRU|CEVAP)\s*:/i.test(satir)) {
        dogruHam = satir.replace(/^(DOGRU|DOĞRU|CEVAP)\s*:\s*/i, '').trim();
      }
    }

    if (!soru || siklar.length < 2 || !dogruHam) continue;

    // DOGRU: C veya DOGRU: JavaScript biçimlerini destekler
    let dogru = dogruHam;
    const harfEslesme = dogruHam.match(/^([A-D])$/i);
    if (harfEslesme) {
      const idx = harfEslesme[1].toUpperCase().charCodeAt(0) - 65;
      if (siklar[idx]) {
        dogru = siklar[idx];
      }
    }

    if (!siklar.includes(dogru)) {
      siklar.push(dogru);
    }

    liste.push({ soru, siklar, dogru });
  }

  return liste;
}

function sorulariYukle(metin, kaynakAdi) {
  const ayrilan = txtAyristir(metin);
  if (ayrilan.length === 0) {
    sorular = [];
    $('#basla').prop('disabled', true);
    $('#dosyaDurum').text('"' + kaynakAdi + '" dosyasından geçerli soru okunamadı. S: / A:–D: / DOGRU: biçimini kontrol edin.');
    return;
  }

  sorular = ayrilan;
  $('#toplam').text(sorular.length);
  $('#basla').prop('disabled', false);
  $('#dosyaDurum').text('Yüklendi: ' + kaynakAdi + ' (' + sorular.length + ' soru)');
}

// Geçerli soruyu ve şıklarını sayfaya yazar
function soruGoster() {
  const s = sorular[sira];
  $('#no').text(sira + 1);
  $('#toplam').text(sorular.length);
  $('#soru').text(s.soru);
  $('#sonraki').hide();
  $('#siklar').empty();

  let siklar = s.siklar;
  if (ayar.karistir) {
    siklar = karistir(siklar);
  }
  siklar.forEach(function (metin) {
    $('<button type="button" class="sik"></button>').text(metin).appendTo('#siklar');
  });

  sureBaslat();
}

// Süre sınırı seçildiyse geri sayımı başlatır
function sureBaslat() {
  sureDurdur();
  if (ayar.sure === 0) {
    $('#sureKutu').hide();
    return;
  }
  kalan = ayar.sure;
  $('#sure').text(kalan).removeClass('az');
  $('#sureKutu').show();
  sayac = setInterval(function () {
    kalan--;
    $('#sure').text(kalan).toggleClass('az', kalan <= 5);
    if (kalan === 0) {
      cevapla(null);
    }
  }, 1000);
}

// Çalışan geri sayımı durdurur
function sureDurdur() {
  clearInterval(sayac);
}

// Şıkları rastgele sıraya dizilmiş yeni bir dizi olarak döndürür
function karistir(dizi) {
  const kopya = dizi.slice();
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const gecici = kopya[i];
    kopya[i] = kopya[j];
    kopya[j] = gecici;
  }
  return kopya;
}

// Ekrandaki şıklar arasından yazısı eşleşeni bulur
function sikBul(metin) {
  return $('.sik').filter(function () {
    return $(this).text() === metin;
  });
}

// Cevabı denetler
function cevapla(secilen) {
  sureDurdur();
  const s = sorular[sira];
  $('.sik').prop('disabled', true);
  sikBul(s.dogru).addClass('dogru');

  if (secilen === s.dogru) {
    puan++;
    $('#puan').text(puan);
  } else if (secilen !== null) {
    sikBul(secilen).addClass('yanlis');
  }

  $('#ilerleme').animate({ width: ((sira + 1) / sorular.length * 100) + '%' }, 300);
  $('#sonraki').text(sira === sorular.length - 1 ? 'Sonucu Gör' : 'Sonraki Soru').fadeIn(200);
}

// Kayıtlı en yüksek puanı okur, kayıt yoksa null döndürür
function rekorOku() {
  try {
    return JSON.parse(localStorage.getItem('enYuksek'));
  } catch (hata) {
    return null;
  }
}

// Puan rekorsa kaydeder ve sonuç yazısına eklenecek metni döndürür
function rekorKaydet() {
  const eski = rekorOku();
  if (puan > 0 && (eski === null || puan / sorular.length > eski.puan / eski.toplam)) {
    try {
      localStorage.setItem('enYuksek', JSON.stringify({ puan: puan, toplam: sorular.length }));
    } catch (hata) {
      return '';
    }
    return ' Yeni en yüksek puan!';
  }
  return '';
}

// Açılış ekranında kayıtlı en yüksek puanı gösterir
function rekorYaz() {
  const r = rekorOku();
  $('#rekor').text(r === null ? '' : 'En yüksek puan: ' + r.puan + ' / ' + r.toplam);
}

// Puanı ve ilerlemeyi sıfırlayıp yarışmayı ilk sorudan başlatır
function baslat() {
  if (sorular.length === 0) return;
  sira = 0;
  puan = 0;
  $('#puan').text(puan);
  $('#ilerleme').css('width', 0);
  $('#ayar').hide();
  $('#sonuc').hide();
  $('#oyun').show();
  soruGoster();
}

// Sonuç ekranını gösterir
function bitir() {
  const oran = puan / sorular.length;
  let mesaj = 'Konuları tekrar etmenizi öneririz.';
  if (oran >= 0.8) {
    mesaj = 'Harika, konuyu çok iyi biliyorsunuz.';
  } else if (oran >= 0.5) {
    mesaj = 'İyi, birkaç konuyu tekrar edin.';
  }

  let rekor = '';
  if (ayar.kaydet) {
    rekor = rekorKaydet();
  }

  $('#sonucYazi').text(puan + ' / ' + sorular.length + ' doğru. ' + mesaj + rekor);
  $('#oyun').fadeOut(200, function () {
    $('#sonuc').fadeIn(200);
  });
}

$(function () {
  // Dışarıdan .txt dosyası seçildiğinde oku
  $('#txtDosya').on('change', function () {
    const dosya = this.files && this.files[0];
    if (!dosya) return;

    const okuyucu = new FileReader();
    okuyucu.onload = function (e) {
      sorulariYukle(String(e.target.result || ''), dosya.name);
    };
    okuyucu.onerror = function () {
      $('#basla').prop('disabled', true);
      $('#dosyaDurum').text('Dosya okunurken hata oluştu.');
    };
    okuyucu.readAsText(dosya, 'UTF-8');
  });

  // Şıklardan birine tıklanınca cevap denetlenir
  $('#siklar').on('click', '.sik', function () {
    cevapla($(this).text());
  });

  // Sonraki soruya geçilir, son soruda sonuç gösterilir
  $('#sonraki').on('click', function () {
    if (sira < sorular.length - 1) {
      sira++;
      soruGoster();
    } else {
      bitir();
    }
  });

  // Başla düğmesi ayarları okuyup yarışmayı başlatır
  $('#basla').on('click', function () {
    ayar.karistir = $('#karistir').prop('checked');
    ayar.sure = Number($('#sureSecim').val());
    ayar.kaydet = $('#kaydet').prop('checked');
    baslat();
  });

  // Yeniden Başla düğmesi açılış ekranına döner
  $('#yeniden').on('click', function () {
    $('#sonuc').hide();
    rekorYaz();
    $('#ayar').fadeIn(200);
  });

  rekorYaz();

  // Live Server/HTTP üzerinde varsa varsayılan sorular.txt dosyasını dene
  if (window.location.protocol !== 'file:') {
    $.ajax({
      url: 'sorular.txt',
      dataType: 'text'
    }).done(function (metin) {
      sorulariYukle(metin, 'sorular.txt');
    }).fail(function () {
      $('#dosyaDurum').text('Bir .txt soru dosyası seçin (S: / A:–D: / DOGRU:).');
    });
  } else {
    $('#dosyaDurum').text('Bir .txt soru dosyası seçin (S: / A:–D: / DOGRU:).');
  }
});