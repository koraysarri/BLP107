$(document).ready(function () {
    for (let i = 1; i <= 31; i++) {
        $('#gun').append(`<option value="${i}">${i}</option>`);
    }

    const suAnkiYil = new Date().getFullYear();
    for (let i = suAnkiYil; i >= 1920; i--) {
        $('#yil').append(`<option value="${i}">${i}</option>`);
    }

    $('#tc').on('input', function () {
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    $('#uyeForm').on('submit', function (e) {
        e.preventDefault();
        let formGecerli = true;

        $('.form-control, .form-select').removeClass('is-invalid');
        $('#yasHata').addClass('d-none');
        $('#sonucMesaji').addClass('d-none').removeClass('alert-success alert-danger');

        const ad = $('#ad').val().trim();
        if (ad.length < 3) {
            $('#ad').addClass('is-invalid');
            formGecerli = false;
        }

        const soyad = $('#soyad').val().trim();
        if (soyad.length < 3) {
            $('#soyad').addClass('is-invalid');
            formGecerli = false;
        }

        const tc = $('#tc').val().trim();
        const sonRakam = parseInt(tc.charAt(tc.length - 1), 10);

        if (tc.length !== 11) {
            $('#tcHata').text('T.C. Kimlik Numarası tam 11 karakter olmalıdır.');
            $('#tc').addClass('is-invalid');
            formGecerli = false;
        } else if (tc.charAt(0) === '0') {
            $('#tcHata').text('T.C. Kimlik Numarası 0 ile başlayamaz.');
            $('#tc').addClass('is-invalid');
            formGecerli = false;
        } else if (sonRakam % 2 !== 0) {
            $('#tcHata').text('T.C. Kimlik Numarası kesinlikle çift sayı olmalıdır.');
            $('#tc').addClass('is-invalid');
            formGecerli = false;
        }

        const gun = parseInt($('#gun').val(), 10);
        const ay = parseInt($('#ay').val(), 10);
        const yil = parseInt($('#yil').val(), 10);

        if (!gun || !ay || !yil) {
            $('#gun, #ay, #yil').addClass('is-invalid');
            $('#yasHata').text('Lütfen doğum tarihinizi eksiksiz seçiniz.').removeClass('d-none');
            formGecerli = false;
        } else {
            const dogumTarihi = new Date(yil, ay - 1, gun);
            if (
                dogumTarihi.getFullYear() !== yil ||
                dogumTarihi.getMonth() !== ay - 1 ||
                dogumTarihi.getDate() !== gun
            ) {
                $('#gun, #ay, #yil').addClass('is-invalid');
                $('#yasHata').text('Geçersiz bir takvim tarihi seçtiniz.').removeClass('d-none');
                formGecerli = false;
            } else {
                const bugun = new Date();
                let yas = bugun.getFullYear() - dogumTarihi.getFullYear();
                const ayFarki = bugun.getMonth() - dogumTarihi.getMonth();

                if (ayFarki < 0 || (ayFarki === 0 && bugun.getDate() < dogumTarihi.getDate())) {
                    yas--;
                }

                if (yas < 18) {
                    $('#gun, #ay, #yil').addClass('is-invalid');
                    $('#yasHata').text('18 yaşından küçükler üye olamaz.').removeClass('d-none');
                    formGecerli = false;
                }
            }
        }
        if (formGecerli) {
            $('#sonucMesaji')
                .removeClass('d-none')
                .addClass('alert-success')
                .html(`<strong>Kayıt Başarılı!</strong> Hoş geldiniz, ${ad} ${soyad}.`);
            $('#uyeForm')[0].reset();
        }
    });
});