/**
 * DOM Elementlerinin Seçimi
 */
const elements = {
    form: document.getElementById('controls-form'),
    data: document.getElementById('qr-data'),
    mainGenerateBtn: document.getElementById('main-generate-btn'),     // Yeni Ana Oluştur Butonu
    accordionBtn: document.getElementById('accordion-btn'),            // Accordion Tıklama Alanı
    accordionContent: document.getElementById('accordion-content'),    // Accordion Kapsayıcısı
    accordionIcon: document.getElementById('accordion-icon'),          // Accordion Yön Oku
    errorCorrection: document.getElementById('error-correction'),
    dotStyle: document.getElementById('dot-style'),
    cornerOuterStyle: document.getElementById('corner-outer-style'),
    cornerInnerStyle: document.getElementById('corner-inner-style'),
    useGradient: document.getElementById('use-gradient'),
    qrColor1: document.getElementById('qr-color-1'),
    qrColor2Group: document.getElementById('qr-color-2-group'),
    qrColor1Hex: document.getElementById('qr-color-1-hex'),
    qrColor2: document.getElementById('qr-color-2'),
    qrColor2Hex: document.getElementById('qr-color-2-hex'),
    qrColorLabel: document.getElementById('qr-color-label'),
    bgColor: document.getElementById('bg-color'),
    bgColorHex: document.getElementById('bg-color-hex'),
    bgTransparent: document.getElementById('bg-transparent'),
    logoUpload: document.getElementById('logo-upload'),
    logoPreviewContainer: document.getElementById('logo-preview-container'),
    logoPreviewImg: document.getElementById('logo-preview-img'),
    logoFilename: document.getElementById('logo-filename'),
    removeLogoBtn: document.getElementById('remove-logo-btn'),
    canvasContainer: document.getElementById('canvas-container'),
    qrPlaceholder: document.getElementById('qr-placeholder'),
    downloadFormat: document.getElementById('download-format'),
    downloadBtn: document.getElementById('download-btn'),
    copyBtn: document.getElementById('copy-btn')
};

let uploadedLogoUrl = null;

const qrCode = new QRCodeStyling({
    width: 300,
    height: 300,
    type: "canvas", 
    data: "https://github.com/",
    image: "",
    margin: 10,
    qrOptions: {
        typeNumber: 0,
        mode: "Byte",
        errorCorrectionLevel: "Q"
    },
    imageOptions: {
        hideBackgroundDots: true,
        imageSize: 0.4,
        margin: 5,
        crossOrigin: "anonymous",
    },
    dotsOptions: { color: "#10b981", type: "rounded" },
    backgroundOptions: { color: "#ffffff" },
    cornersSquareOptions: { color: "#10b981", type: "extra-rounded" },
    cornersDotOptions: { color: "#10b981", type: "dot" }
});

qrCode.append(elements.canvasContainer);


/**
 * Accordion Aç/Kapa Mantığı (Tailwind Max-Height ile)
 */
function toggleAccordion() {
    // max-height '0px' ise veya hiç yoksa aç, aksi halde kapat
    if (elements.accordionContent.style.maxHeight === '0px' || !elements.accordionContent.style.maxHeight) {
        // İçeriğin gerçek o anki scroll yüksekliğini alıp css'e set ediyoruz
        const scrollHeight = elements.accordionContent.scrollHeight;
        elements.accordionContent.style.maxHeight = scrollHeight + 'px';
        elements.accordionContent.style.opacity = '1';
        elements.accordionIcon.classList.add('rotate-180');
        
        // Timeout sonrası max-height'ı none falan yapmak riskli olabilir,
        // o yüzden açıldıktan sonra içeriğin büyüme ihtimaline karşı tekrar hesaplayabilmesi için
        // boyut değiştikçe (mesela logo eklenince) ufak bir update fonksiyonu gerekebilir.
    } else {
        elements.accordionContent.style.maxHeight = '0px';
        elements.accordionContent.style.opacity = '0';
        elements.accordionIcon.classList.remove('rotate-180');
    }
}

// Logo yüklendiğinde ya da silindiğinde açık accordion'un yüksekliğini ufak bir pay ile güncelle
function updateAccordionHeight() {
    if (elements.accordionContent.style.maxHeight !== '0px' && elements.accordionContent.style.maxHeight) {
        elements.accordionContent.style.maxHeight = 'none'; // Geçici kaldır ki kendi sığsın
        const newHeight = elements.accordionContent.scrollHeight;
        elements.accordionContent.style.maxHeight = newHeight + 'px';
    }
}

elements.accordionBtn.addEventListener('click', toggleAccordion);


/**
 * Arayüz detayları güncellenince (renk kodları vs) DOM'a yazar.
 */
function updateUIDetails() {
    elements.qrColor1Hex.textContent = elements.qrColor1.value;
    elements.qrColor2Hex.textContent = elements.qrColor2.value;
    elements.bgColorHex.textContent = elements.bgColor.value;

    if (elements.useGradient.checked) {
        elements.qrColor2Group.classList.remove('opacity-50', 'pointer-events-none');
        elements.qrColorLabel.textContent = "Birinci Renk (Gradyan)";
    } else {
        elements.qrColor2Group.classList.add('opacity-50', 'pointer-events-none');
        elements.qrColorLabel.textContent = "QR Rengi (Tek Renk)";
    }
    
    if (elements.bgTransparent.checked) {
        elements.bgColor.parentElement.classList.add('opacity-50', 'pointer-events-none');
    } else {
        elements.bgColor.parentElement.classList.remove('opacity-50', 'pointer-events-none');
    }
}

/**
 * Live Update: Canlı QR oluşturucu.
 * Form içerisindeki tüm ayarlar baz alınarak karekodu çizer.
 */
function updateQRCode() {
    let rawData = elements.data.value.trim();
    
    if (!rawData) {
        elements.qrPlaceholder.classList.remove('opacity-0');
        elements.canvasContainer.classList.add('opacity-0', 'scale-95');
        elements.downloadBtn.disabled = true;
        elements.copyBtn.disabled = true;
        return;
    }

    elements.qrPlaceholder.classList.add('opacity-0');
    elements.canvasContainer.classList.remove('opacity-0', 'scale-95');
    elements.downloadBtn.disabled = false;
    elements.copyBtn.disabled = false;

    let dotsOptions = { type: elements.dotStyle.value };
    let cornersSquareOptions = { type: elements.cornerOuterStyle.value };
    let cornersDotOptions = { type: elements.cornerInnerStyle.value };

    if (elements.useGradient.checked) {
        const gradientSettings = {
            type: "linear",
            rotation: Math.PI / 4,
            colorStops: [{ offset: 0, color: elements.qrColor1.value }, { offset: 1, color: elements.qrColor2.value }]
        };
        dotsOptions.gradient = gradientSettings;
        cornersSquareOptions.gradient = gradientSettings;
        cornersDotOptions.gradient = gradientSettings;
        
        delete dotsOptions.color;
        delete cornersSquareOptions.color;
        delete cornersDotOptions.color;
    } else {
        const solidColor = elements.qrColor1.value;
        dotsOptions.color = solidColor;
        cornersSquareOptions.color = solidColor;
        cornersDotOptions.color = solidColor;
        
        delete dotsOptions.gradient;
        delete cornersSquareOptions.gradient;
        delete cornersDotOptions.gradient;
    }

    let backgroundOptions = {
        color: elements.bgTransparent.checked ? "transparent" : elements.bgColor.value
    };

    qrCode.update({
        data: rawData,
        image: uploadedLogoUrl || "",
        qrOptions: { errorCorrectionLevel: elements.errorCorrection.value },
        dotsOptions: dotsOptions,
        cornersSquareOptions: cornersSquareOptions,
        cornersDotOptions: cornersDotOptions,
        backgroundOptions: backgroundOptions
    });
}

/**
 * Event Listeners
 */
elements.form.addEventListener('input', () => {
    updateUIDetails();
    updateQRCode();
});

elements.data.addEventListener('input', () => {
    // Hem data yazıldığında hem de formdan değiştiğinde önizleme güncellenir.
    updateQRCode();
});

elements.useGradient.addEventListener('change', () => {
    updateUIDetails();
    updateQRCode();
});

elements.bgTransparent.addEventListener('change', () => {
    updateUIDetails();
    updateQRCode();
});

// "Oluştur" butonuna tıklandığında focus ver veya ufak animasyon triggerla
elements.mainGenerateBtn.addEventListener('click', () => {
    const rawData = elements.data.value.trim();
    if (!rawData) {
        elements.data.focus();
        // Shake animasyonu gibi bir uyarı eklenebilir basitçe.
    } else {
        // Varsa sağ panele scroll ettir
        elements.canvasContainer.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Hafif parlama animasyonu ekle
        elements.canvasContainer.parentElement.classList.add('duration-500', 'shadow-[0_0_80px_rgba(16,185,129,0.3)]');
        setTimeout(() => {
            elements.canvasContainer.parentElement.classList.remove('shadow-[0_0_80px_rgba(16,185,129,0.3)]');
        }, 600);
    }
});


/**
 * Logo İşlemleri
 */
elements.logoUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        elements.logoFilename.textContent = file.name;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            uploadedLogoUrl = event.target.result;
            elements.logoPreviewImg.src = uploadedLogoUrl;
            
            elements.logoPreviewContainer.classList.remove('hidden');
            elements.logoPreviewContainer.classList.add('flex');
            
            updateQRCode();
            updateAccordionHeight(); // Accordion boyutunu düzelt
        };
        reader.readAsDataURL(file);
    }
});

elements.removeLogoBtn.addEventListener('click', () => {
    elements.logoUpload.value = ''; 
    uploadedLogoUrl = null; 
    elements.logoPreviewImg.src = '';
    
    elements.logoPreviewContainer.classList.add('hidden');
    elements.logoPreviewContainer.classList.remove('flex');
    
    updateQRCode();
    updateAccordionHeight(); // Accordion boyutunu düzelt
});

/**
 * İndirme ve Kopyalama İşlevleri
 */
elements.downloadBtn.addEventListener('click', () => {
    if (!elements.downloadBtn.disabled) {
        const format = elements.downloadFormat.value;
        qrCode.download({ name: "Premium-QR-Kod", extension: format });
    }
});

elements.copyBtn.addEventListener('click', async () => {
    if (!elements.copyBtn.disabled) {
        try {
            const blob = await qrCode.getRawData("png");
            if (blob) {
                const item = new ClipboardItem({ "image/png": blob });
                await navigator.clipboard.write([item]);
                
                const originalText = elements.copyBtn.innerHTML;
                elements.copyBtn.innerHTML = `<i class="fa-solid fa-check"></i><span>Kopyalandı</span>`;
                elements.copyBtn.classList.add('copy-success');
                
                setTimeout(() => {
                    elements.copyBtn.innerHTML = originalText;
                    elements.copyBtn.classList.remove('copy-success');
                }, 2000);
            }
        } catch (error) {
            console.error("Kopyalama hatası:", error);
            alert("QR Kod kopyalanamadı. Tarayıcınız desteklemiyor olabilir.");
        }
    }
});

updateUIDetails();
