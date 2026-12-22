$(function () {
    // 1) Malzeme Hesaplayıcı (1, 2, 4 Somun)
    $(document).on('click', '.somun-btn', function () {
      const carpan = Number($(this).attr('data-carpan')) || 1;
  
      $('.somun-btn').removeClass('active');
      $(this).addClass('active');
  
      $('.miktar').each(function () {
        const temel = Number($(this).attr('data-temel'));
        if (!isNaN(temel)) {
          $(this).text(temel * carpan);
        }
      });
    });
  
    // Malzeme üstünü çizme
    $(document).on('click', '#malzemeListesi .malzeme-item', function (e) {
      const $cb = $(this).find('input[type="checkbox"]');
      if (!$(e.target).is('input')) {
        $cb.prop('checked', !$cb.prop('checked'));
      }
      $(this).toggleClass('tamam', $cb.prop('checked'));
    });
  
    // 2) Adım Adım İlerleme Çubuğu
    function ilerlemeGuncelle() {
      const toplam = $('.adim-kart').length;
      const biten = $('.adim-kart.bitti').length;
      const yuzde = toplam > 0 ? Math.round((biten / toplam) * 100) : 0;
  
      $('#ilerlemeCubuk').css('width', yuzde + '%').attr('aria-valuenow', yuzde);
      $('#ilerlemeYazi').text(biten + ' / ' + toplam + ' adım tamamlandı');
    }
  
    $(document).on('click', '.adim-btn', function () {
      const $btn = $(this);
      const $kart = $btn.closest('.adim-kart');
      $kart.toggleClass('bitti');
  
      if ($kart.hasClass('bitti')) {
        $btn.text('Tamamlandı ✓').removeClass('btn-outline-karamel').addClass('btn-success');
      } else {
        $btn.text('Tamamlandı İşaretle').removeClass('btn-success').addClass('btn-outline-karamel');
      }
  
      ilerlemeGuncelle();
    });
  
    // 3) Fırın Zamanlayıcısı (45 dk = 2700 sn)
    const VARSAYILAN_SURE = 45 * 60;
    let kalanSaniye = VARSAYILAN_SURE;
    let timerId = null;
  
    function zamaniYaz() {
      const dk = Math.floor(kalanSaniye / 60);
      const sn = kalanSaniye % 60;
      const metin = String(dk).padStart(2, '0') + ':' + String(sn).padStart(2, '0');
      $('#zamanGoster').text(metin);
    }
  
    $(document).on('click', '#zamanBaslat', function () {
      if (timerId !== null) return;
      if (kalanSaniye <= 0) {
        kalanSaniye = VARSAYILAN_SURE;
        zamaniYaz();
      }
  
      timerId = setInterval(function () {
        if (kalanSaniye > 0) {
          kalanSaniye--;
          zamaniYaz();
        } else {
          clearInterval(timerId);
          timerId = null;
          $('#zamanGoster').text('BİTTİ!');
        }
      }, 1000);
    });
  
    $(document).on('click', '#zamanDurdur', function () {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    });
  
    $(document).on('click', '#zamanSifirla', function () {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
      kalanSaniye = VARSAYILAN_SURE;
      zamaniYaz();
    });
  
    // 4) Köşeden Çıkan Pop-up Test (Gerçek Sorular)
    const testSorulari = [
      {
        soru: 'Sıcak bir dilim hurmalı cevizli ekmeğin üzerine en çok ne yakışır?',
        secenekler: [
          { metin: 'Tuzlu tereyağı ile tatlı-tuzlu dengesi', puan: 3 },
          { metin: 'Tahin ve pekmez ile yoğun aroma', puan: 3 },
          { metin: 'Sade, hiçbir şey sürmeden', puan: 2 },
          { metin: 'Ekmek arası tercih etmem', puan: 1 }
        ]
      },
      {
        soru: 'İçindeki hurma ve ceviz oranı sence nasıl olmalı?',
        secenekler: [
          { metin: 'Her lokmada bol hurma ve iri ceviz gelsin', puan: 3 },
          { metin: 'Hamuru bastırmayacak dengeli oranda', puan: 2 },
          { metin: 'Sadece hafif bir aroma verse yeter', puan: 1 }
        ]
      },
      {
        soru: 'Hurmaları hamura eklemeden önce ne yapmak kıvamı artırır?',
        secenekler: [
          { metin: 'Doğrayıp ılık suda bekletmek ve süzmek', puan: 3 },
          { metin: 'Doğrudan buzlu halini katmak', puan: 1 },
          { metin: 'Kızgın yağda kızartmak', puan: 1 }
        ]
      },
      {
        soru: 'Fırından çıkan ekmeği dilimlemeden önce ne yapmalısın?',
        secenekler: [
          { metin: 'En az 30 dakika tel ızgarada soğutmak', puan: 3 },
          { metin: 'Hemen sıcakken kalın kalın kesmek', puan: 2 },
          { metin: 'Buzdolabına kaldırmak', puan: 1 }
        ]
      },
      {
        soru: 'Bu ekmeği en çok hangi öğünde tüketirsin?',
        secenekler: [
          { metin: 'Hafta sonu kahvaltısında çay/kahveyle', puan: 3 },
          { metin: 'İkindi molasında tek dilim', puan: 3 },
          { metin: 'Ara sıra denk gelirse', puan: 2 }
        ]
      }
    ];
  
    const MAX_PUAN = testSorulari.length * 3;
    let soruIndex = 0;
    let toplamPuan = 0;
    let otomatikAcildi = false;
  
    function testSorusuGoster() {
      const aktif = testSorulari[soruIndex];
      let html = '<p class="fw-semibold small text-karamel mb-1">Soru ' + (soruIndex + 1) + ' / ' + testSorulari.length + '</p>';
      html += '<p class="fw-medium mb-3">' + aktif.soru + '</p>';
      html += '<div class="d-grid gap-2">';
  
      aktif.secenekler.forEach(function (sec) {
        html += '<button type="button" class="quiz-secenek" data-puan="' + sec.puan + '">' + sec.metin + '</button>';
      });
  
      html += '</div>';
      $('#quizIcerik').html(html);
    }
  
    function testSonucuGoster() {
      let baslik = '';
      let aciklama = '';
  
      if (toplamPuan >= 12) {
        baslik = 'Gerçek Hurma & Ceviz Tutkunu!';
        aciklama = 'Hem lezzetini hem fırın inceliklerini çok iyi biliyorsun; bu tarif tam sana göre.';
      } else if (toplamPuan >= 8) {
        baslik = 'Keyifli Gurme';
        aciklama = 'Damak tadın sağlam; birkaç ufak fırın püf noktasıyla efsane somunlar çıkarırsın.';
      } else {
        baslik = 'Meraklı Deneyici';
        aciklama = 'Henüz alışkanlığın değil ama yukarıdaki adımlarla ilk denemede fikrin değişebilir.';
      }
  
      const html =
        '<div class="text-center py-2">' +
        '<div class="badge rounded-pill badge-altin mb-2 px-3 py-2">Puanın: ' + toplamPuan + ' / ' + MAX_PUAN + '</div>' +
        '<h5 class="font-serif fw-bold mb-2">' + baslik + '</h5>' +
        '<p class="small text-muted mb-3">' + aciklama + '</p>' +
        '<button type="button" class="btn btn-sm btn-karamel rounded-pill px-4" id="quizTekrarBtn">Tekrar Çöz</button>' +
        '</div>';
  
      $('#quizIcerik').html(html);
    }
  
    function quizAc() {
      $('#quizAcBtn').stop(true, true).fadeOut(150);
      $('#quizPopup')
        .stop(true, true)
        .fadeIn(220, function () {
          $(this).addClass('acik');
        });
    }
  
    function quizKapat() {
      $('#quizPopup')
        .stop(true, true)
        .removeClass('acik')
        .fadeOut(180, function () {
          $('#quizAcBtn').stop(true, true).fadeIn(200);
        });
    }
  
    // Başlangıç durumu
    zamaniYaz();
    ilerlemeGuncelle();
    testSorusuGoster();
  
    setTimeout(function () {
      if (!otomatikAcildi && !$('#quizPopup').is(':visible')) {
        otomatikAcildi = true;
        quizAc();
      }
    }, 2500);
  
    $(document).on('click', '#quizAcBtn', function () {
      otomatikAcildi = true;
      quizAc();
    });
  
    $(document).on('click', '#quizKapatBtn', function () {
      quizKapat();
    });
  
    $(document).on('click', '#quizIcerik .quiz-secenek', function () {
      toplamPuan += Number($(this).attr('data-puan')) || 0;
      soruIndex++;
  
      if (soruIndex < testSorulari.length) {
        testSorusuGoster();
      } else {
        testSonucuGoster();
      }
    });
  
    $(document).on('click', '#quizTekrarBtn', function () {
      soruIndex = 0;
      toplamPuan = 0;
      testSorusuGoster();
    });
  });