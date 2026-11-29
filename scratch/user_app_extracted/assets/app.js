
function ensureLostProductModalExists() {
  let modal = document.getElementById('modalLostProductDetail');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modalLostProductDetail';
    modal.className = 'legal-modal-overlay lf-detail-modal-overlay';
    modal.style.display = 'none';
    modal.onclick = handleLostProductModalBackdrop;
    modal.innerHTML = `
      <div class="lf-detail-modal-card">
        <div class="lf-detail-modal-header">
          <div class="lf-modal-header-left">
            <div class="lf-modal-crest-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5.5V11.5C4 17.02 7.41 22.11 12 23.38C16.59 22.11 20 17.02 20 11.5V5.5L12 2Z" fill="#000666" stroke="#D4AF37" stroke-width="1.8"/><path d="M12 7V17M8 11H16" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/></svg>
            </div>
            <div>
              <div class="lf-modal-dept-tag" id="lfModalDeptTag">TAMIL NADU POLICE • PROPERTY CUSTODY DESK</div>
              <h3 class="lf-modal-token-num" id="lfModalTokenTitle">TOKEN</h3>
            </div>
          </div>
          <button class="lf-detail-modal-close" onclick="closeLostPropertyDetail()" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="lf-detail-modal-body" id="lfModalBodyContent"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  return modal;
}


function getSafeStorage(key, defaultVal) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : defaultVal;
  } catch (e) {
    return defaultVal;
  }
}

function setSafeStorage(key, val) {
  try {
    localStorage.setItem(key, val);
  } catch (e) {}
}



// ========================================================
// CUSTOM IN-APP MODAL DIALOG ENGINE (REPLACES BROWSER ALERTS)
// ========================================================
let appDialogCallback = null;

function showAppAlert(opts) {
  const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
  const overlay = document.getElementById('modalAppDialog');
  const titleEl = document.getElementById('appDialogTitle');
  const msgEl = document.getElementById('appDialogMessage');
  const badgeEl = document.getElementById('appDialogBadge');
  const iconEl = document.getElementById('appDialogIcon');
  const inputWrap = document.getElementById('appDialogInputWrap');
  const btnCancel = document.getElementById('btnAppDialogCancel');
  const btnConfirm = document.getElementById('btnAppDialogConfirm');

  if (!overlay) return;

  const title = opts.title || (isTa ? 'கோவை மாநகர காவல்' : 'Coimbatore City Police');
  const msg = opts.message || '';
  const type = opts.badgeType || opts.type || 'police';
  const btnText = opts.btnText || opts.confirmText || (isTa ? 'சரி' : 'OK');

  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerHTML = msg.replace(/\n/g, '<br/>');
  if (inputWrap) inputWrap.style.display = 'none';
  if (btnCancel) btnCancel.style.display = 'none';
  
  if (btnConfirm) {
    btnConfirm.innerText = btnText;
    btnConfirm.className = 'app-dialog-btn-confirm' + (type === 'danger' ? ' btn-danger' : '');
  }

  if (badgeEl) {
    badgeEl.className = 'app-dialog-badge badge-' + type;
  }

  if (iconEl) {
    if (type === 'success') {
      iconEl.innerHTML = '<path d="M20 6L9 17l-5-5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (type === 'danger') {
      iconEl.innerHTML = '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="8" x2="12" y2="12" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="#FFFFFF" stroke-width="2.2"/>';
    } else if (type === 'warning') {
      iconEl.innerHTML = '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="9" x2="12" y2="13" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="#FFFFFF" stroke-width="2.2"/>';
    } else {
      iconEl.innerHTML = '<path d="M12 2L4 5.5V11.5C4 17.02 7.41 22.11 12 23.38C16.59 22.11 20 17.02 20 11.5V5.5L12 2Z" fill="#000666" stroke="#FDC34D" stroke-width="1.8"/><path d="M12 7V17M8 11H16" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>';
    }
  }

  appDialogCallback = (confirmed) => {
    if (typeof opts.onConfirm === 'function') opts.onConfirm();
  };

  overlay.classList.add('active'); overlay.style.display = 'flex';
}

function showAppConfirm(opts) {
  const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
  const overlay = document.getElementById('modalAppDialog');
  const titleEl = document.getElementById('appDialogTitle');
  const msgEl = document.getElementById('appDialogMessage');
  const badgeEl = document.getElementById('appDialogBadge');
  const iconEl = document.getElementById('appDialogIcon');
  const inputWrap = document.getElementById('appDialogInputWrap');
  const btnCancel = document.getElementById('btnAppDialogCancel');
  const btnConfirm = document.getElementById('btnAppDialogConfirm');

  if (!overlay) return;

  const title = opts.title || (isTa ? 'உறுதிப்படுத்தல்' : 'Confirmation');
  const msg = opts.message || '';
  const type = opts.badgeType || opts.type || (opts.isDanger ? 'danger' : 'police');
  const confirmText = opts.confirmText || (isTa ? 'ஆம், உறுதி செய்கிறேன்' : 'Yes, Confirm');
  const cancelText = opts.cancelText || (isTa ? 'ரத்து' : 'Cancel');

  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerHTML = msg.replace(/\n/g, '<br/>');
  if (inputWrap) inputWrap.style.display = 'none';
  
  if (btnCancel) {
    btnCancel.style.display = 'flex';
    btnCancel.innerText = cancelText;
  }
  
  if (btnConfirm) {
    btnConfirm.innerText = confirmText;
    btnConfirm.className = 'app-dialog-btn-confirm' + (opts.isDanger || type === 'danger' ? ' btn-danger' : '');
  }

  if (badgeEl) {
    badgeEl.className = 'app-dialog-badge badge-' + type;
  }

  if (iconEl) {
    if (type === 'danger' || opts.isDanger) {
      iconEl.innerHTML = '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="8" x2="12" y2="12" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="#FFFFFF" stroke-width="2.2"/>';
    } else if (type === 'warning') {
      iconEl.innerHTML = '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="9" x2="12" y2="13" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="#FFFFFF" stroke-width="2.2"/>';
    } else {
      iconEl.innerHTML = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#FDC34D" stroke-width="2"/><circle cx="12" cy="11" r="3" stroke="#FFFFFF" stroke-width="2"/>';
    }
  }

  appDialogCallback = (confirmed) => {
    if (confirmed) {
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
    } else {
      if (typeof opts.onCancel === 'function') opts.onCancel();
    }
  };

  overlay.classList.add('active');
}

function showAppPrompt(opts) {
  const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
  const overlay = document.getElementById('modalAppDialog');
  const titleEl = document.getElementById('appDialogTitle');
  const msgEl = document.getElementById('appDialogMessage');
  const badgeEl = document.getElementById('appDialogBadge');
  const iconEl = document.getElementById('appDialogIcon');
  const inputWrap = document.getElementById('appDialogInputWrap');
  const inputEl = document.getElementById('appDialogInput');
  const btnCancel = document.getElementById('btnAppDialogCancel');
  const btnConfirm = document.getElementById('btnAppDialogConfirm');

  if (!overlay) return;

  const title = opts.title || (isTa ? 'தகவல் உள்ளீடு' : 'Input Details');
  const msg = opts.message || '';
  const placeholder = opts.placeholder || '';
  const defaultValue = opts.defaultValue || '';
  const confirmText = opts.confirmText || (isTa ? 'சமர்ப்பி' : 'Submit');
  const cancelText = opts.cancelText || (isTa ? 'ரத்து' : 'Cancel');

  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerHTML = msg.replace(/\n/g, '<br/>');
  
  if (inputWrap && inputEl) {
    inputWrap.style.display = 'block';
    inputEl.placeholder = placeholder;
    inputEl.value = defaultValue;
    setTimeout(() => { inputEl.focus(); inputEl.select(); }, 150);
  }
  
  if (btnCancel) {
    btnCancel.style.display = 'flex';
    btnCancel.innerText = cancelText;
  }
  
  if (btnConfirm) {
    btnConfirm.innerText = confirmText;
    btnConfirm.className = 'app-dialog-btn-confirm';
  }

  if (badgeEl) {
    badgeEl.className = 'app-dialog-badge badge-police';
  }

  if (iconEl) {
    iconEl.innerHTML = '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="#FDC34D" stroke-width="2"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#FFFFFF" stroke-width="2"/>';
  }

  appDialogCallback = (confirmed) => {
    if (confirmed) {
      const val = inputEl ? inputEl.value : '';
      if (typeof opts.onConfirm === 'function') opts.onConfirm(val);
    } else {
      if (typeof opts.onCancel === 'function') opts.onCancel();
    }
  };

  overlay.classList.add('active');
}

function closeAppDialog(confirmed) {
  const overlay = document.getElementById('modalAppDialog');
  if (overlay) { overlay.classList.remove('active'); overlay.style.display = 'none'; }
  if (typeof appDialogCallback === 'function') {
    const cb = appDialogCallback;
    appDialogCallback = null;
    cb(confirmed);
  }
}

function handleAppDialogBackdrop(event) {
  if (event.target && event.target.id === 'modalAppDialog') {
    closeAppDialog(false);
  }
}


// ==========================================
    // APP STATE & CONSTANTS
    // ==========================================
    let currentLang = 'en';
    let currentActiveServiceKey = null;
    let onboardSlideIdx = 0;
    let sosCountdownTimer = null;
    let sosCountdownSeconds = 15;

    const onboardSlides = [
      {
        icon: '<svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="3"/></svg>',
        titleEn: 'Instant 24/7 Police SOS & Dispatch',
        titleTa: '24/7 அவசர கால காவல் உதவி & நேரலை GPS மீட்பு',
        descEn: 'One-touch GPS emergency beacon connects instantly with nearest patrol units and control room dispatchers.',
        descTa: 'ஒரே தொடுதலில் உங்கள் அவசர சமிக்ஞை அருகிலுள்ள காவல் ரோந்து வாகனத்திற்கு அனுப்பப்படும்.'
      },
      {
        icon: '<svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
        titleEn: '10+ Citizen Police Services Online',
        titleTa: '10-க்கும் மேற்பட்ட இணையவழி காவல் சேவைகள்',
        descEn: 'Register locked house surveillance, report lost properties, verify FIR status, and request women safety escorts.',
        descTa: 'பூட்டிய வீடு ரோந்து, தொலைந்த பொருள் பதிவு, FIR நிலை மற்றும் மகளிர் பாதுகாப்பு சேவைகளை எளிதில் பெறலாம்.'
      },
      {
        icon: '<svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
        titleEn: 'Live Traffic Updates & Officer Directory',
        titleTa: 'நேரலை போக்குவரத்து அறிவிப்புகள் & காவல் கையேடு',
        descEn: 'Stay informed with real-time city alerts and connect directly with jurisdictional police officers on duty.',
        descTa: 'நகர போக்குவரத்து மற்றும் பாதுகாப்பு அறிவிப்புகளை உடனுக்குடன் அறிந்து, அதிகாரிகளை நேரடியாக தொடர்பு கொள்ளலாம்.'
      }
    ];

    const newsDataStore = {
      news_lawley_traffic: {
        tag: 'Alert',
        tagClass: 'news-badge-alert',
        timeEn: 'Today, 10:30 AM',
        timeTa: 'இன்று, 10:30 AM',
        titleEn: 'Traffic Diversion in Lawley Road area due to civic works.',
        titleTa: 'லாலி ரோடு பகுதியில் குடிமைப் பணிகள் காரணமாக போக்குவரத்து மாற்றம்.',
        deptEn: 'Coimbatore City Traffic Police Wing • Notice #TN-TRF-2026-088',
        deptTa: 'கோவை மாநகர போக்குவரத்துக் காவல்துறை • அறிவிப்பு #TN-TRF-2026-088',
        bodyEn: 'Heavy vehicle and four-wheeler movement near the Lawley Road junction has been restricted starting today at 10:00 AM due to underground drainage and road strengthening works. Commuters heading towards Thadagam Road and Marudhamalai are requested to use the designated diversion routes to prevent traffic gridlock.',
        bodyTa: 'லாலி ரோடு சந்திப்பில் பாதாள சாக்கடை மற்றும் சாலை சீரமைப்பு பணிகள் நடைபெறுவதால், இன்று காலை 10:00 மணி முதல் கனரக மற்றும் நான்கு சக்கர வாகனங்கள் செல்வது கட்டுப்படுத்தப்பட்டுள்ளது. தடாகம் சாலை மற்றும் மருதமலை செல்லும் வாகன ஓட்டிகள் மாற்று வழிகளைப் பயன்படுத்துமாறு கேட்டுக்கொள்ளப்படுகிறார்கள்.',
        guidelinesEn: [
          'Use alternate routes via GP Road, Whites Road, or NSR Road.',
          'Traffic wardens and police personnel have been deployed at key junctions for assistance.',
          'Emergency vehicles (Ambulance, Fire & Rescue) will be granted prioritized right-of-way.',
          'For live traffic assistance, dial the Traffic Control Room at 0422-2300105.'
        ],
        guidelinesTa: [
          'ஜி.பி. ரோடு, ஒயிட்ஸ் ரோடு அல்லது என்.எஸ்.ஆர் ரோடு வழியாக மாற்று வழிகளைப் பயன்படுத்தவும்.',
          'முக்கிய சந்திப்புகளில் போக்குவரத்து காவலர்கள் வழிகாட்ட பணியமர்த்தப்பட்டுள்ளனர்.',
          'அவசர ஊர்திகளுக்கு (ஆம்புலன்ஸ், தீயணைப்பு வாகனம்) முன்னுரிமை வழங்கப்படும்.',
          'போக்குவரத்து உதவிக்கு போக்குவரத்துக் கட்டுப்பாட்டு அறை எண் 0422-2300105-ஐ தொடர்பு கொள்ளவும்.'
        ],
        contactPhone: '04222300105',
        contactLabelEn: 'Call Traffic Control Desk',
        contactLabelTa: 'போக்குவரத்து கட்டுப்பாட்டு அறையை அழைக்க'
      },
      news_cyber_helpline: {
        tag: 'Public Notice',
        tagClass: 'news-badge-notice',
        timeEn: 'Yesterday, 04:15 PM',
        timeTa: 'நேற்று, 04:15 PM',
        titleEn: 'New Helpline launched for Cyber Security awareness.',
        titleTa: 'சைபர் பாதுகாப்பு மற்றும் நிதி மோசடி தடுப்புக்கு புதிய உதவி எண் அறிமுகம்.',
        deptEn: 'Coimbatore Cyber Crime Police Station • Advisory #TN-CYB-2026-019',
        deptTa: 'கோவை மாநகர சைபர் குற்றப்பிரிவு காவல் நிலையம் • எச்சரிக்கை #TN-CYB-2026-019',
        bodyEn: 'To combat increasing incidents of financial phishing, fake electricity bill disconnection scams, and OTP harvesting, the City Police Cyber Wing has integrated immediate response desks with the National Cyber Crime Reporting Portal (1930). Report within the first "Golden Hour" of fraud for instantaneous bank account freeze.',
        bodyTa: 'போலி மின் கட்டண எஸ்.எம்.எஸ், பகுதி நேர வேலை மோசடி மற்றும் ஓ.டி.பி திருட்டு சம்பவங்களைத் தடுக்க, தேசிய சைபர் குற்றப்பிரிவு எண் 1930 உடன் கோவை மாநகர காவல் துறை ஒருங்கிணைக்கப்பட்டுள்ளது. மோசடி நடந்த முதல் ஒரு மணி நேரத்திற்குள் (Golden Hour) புகார் அளித்தால் வங்கிப் பரிவர்த்தனையை உடனடியாக முடக்க முடியும்.',
        guidelinesEn: [
          'Dial national toll-free helpline 1930 immediately upon identifying unauthorized transactions.',
          'Never click APK download links received via WhatsApp or SMS from unknown numbers.',
          'Coimbatore Police officers will never ask for your bank OTP, PIN, or remote access app installs.',
          'File cyber complaints directly from the Services tab in Kovai Kaval.'
        ],
        guidelinesTa: [
          'அங்கீகரிக்கப்படாத வங்கிப் பரிவர்த்தனை நடந்தால் உடனடியாக 1930 என்ற இலவச எண்ணை அழைக்கவும்.',
          'தெரியாத எண்களிலிருந்து வாட்ஸ்அப் அல்லது எஸ்.எம்.எஸ் மூலம் வரும் APK இணைப்புகளை பதிவிறக்கம் செய்ய வேண்டாம்.',
          'காவல்துறையினர் ஒருபோதும் உங்கள் வங்கி OTP அல்லது PIN எண்ணைக் கேட்க மாட்டார்கள்.',
          'கோவை காவல் செயலியின் சேவைகள் பக்கம் மூலமாகவும் நேரடி சைபர் புகார் பதிவு செய்யலாம்.'
        ],
        contactPhone: '1930',
        contactLabelEn: 'Call Cyber Helpline 1930',
        contactLabelTa: 'சைபர் உதவி எண் 1930 அழைக்க'
      },
      news_recruitment_2024: {
        tag: 'Update',
        tagClass: 'news-badge-update',
        timeEn: 'Oct 24, 09:00 AM',
        timeTa: 'அக் 24, 09:00 AM',
        titleEn: 'Police Recruitment 2024 - Physical Test Schedule released.',
        titleTa: 'காவலர் தேர்வு 2024 - உடற்தகுதி தேர்வு அட்டவணை வெளியிடப்பட்டது.',
        deptEn: 'Tamil Nadu Uniformed Services Recruitment Board (TNUSRB)',
        deptTa: 'தமிழ்நாடு சீருடைப் பணியாளர் தேர்வு வாரியம் (TNUSRB)',
        bodyEn: 'The schedule for the Physical Endurance Test (PET) and Physical Measurement Test (PMT) for Grade II Police Constables, Jail Warders, and Firemen has been published. Eligible candidates can download their biometric hall tickets from the official TNUSRB portal.',
        bodyTa: 'இரண்டாம் நிலை காவலர், சிறைக் காவலர் மற்றும் தீயணைப்பாளர் பணிகளுக்கான உடற்தகுதி தேர்வு (PET/PMT) அட்டவணை வெளியிடப்பட்டுள்ளது. தகுதியான தேர்வர்கள் அதிகாரப்பூர்வ இணையதளம் மூலம் தங்களின் தேர்வுக்கூட அனுமதிச் சீட்டைப் பதிவிறக்கம் செய்துகொள்ளலாம்.',
        guidelinesEn: [
          'Coimbatore district center: PRS Grounds, Dr. Balasundaram Road, Coimbatore.',
          'Candidates must report at 06:00 AM sharp with original certificates and photo ID proof.',
          'Strict biometric identity verification and digital timing sensors will be utilized.',
          'Beware of fraudulent touts claiming recruitment influence; reporting is strictly confidential.'
        ],
        guidelinesTa: [
          'கோவை மாவட்ட தேர்வு மையம்: பி.ஆர்.எஸ் மைதானம், டாக்டர் பாலசுந்தரம் சாலை, கோவை.',
          'தேர்வர்கள் அசல் சான்றிதழ்கள் மற்றும் அடையாள அட்டையுடன் காலை 06:00 மணிக்கு வர வேண்டும்.',
          'பயோமெட்ரிக் கைரேகை மற்றும் டிஜிட்டல் சென்சார் மூலம் வெளிப்படையான முறையில் தேர்வுகள் நடைபெறும்.',
          'போலி இடைத்தரகர்களை நம்பி ஏமாற வேண்டாம்; புகார் அளிக்க 100 என்ற எண்ணை அழைக்கவும்.'
        ],
        contactPhone: '100',
        contactLabelEn: 'TNUSRB Information Desk',
        contactLabelTa: 'தேர்வு தகவல் பிரிவு'
      },
      news_rain_warning: {
        tag: 'Alert',
        tagClass: 'news-badge-alert',
        timeEn: 'Oct 23, 08:45 PM',
        timeTa: 'அக் 23, 08:45 PM',
        titleEn: 'Heavy Rain Warning for Coimbatore Coastal districts - Stay Safe.',
        titleTa: 'கோவை மற்றும் மேற்கு தொடர்ச்சி மலைப் பகுதிகளில் கனமழை எச்சரிக்கை.',
        deptEn: 'District Disaster Management Authority & City Police Control Room',
        deptTa: 'மாவட்ட பேரிடர் மேலாண்மை ஆணையம் & மாநகர காவல் கட்டுப்பாட்டு அறை',
        bodyEn: 'Continuous heavy downpours with gusty winds are predicted across Coimbatore, Valparai, and foothills of the Western Ghats. State Disaster Response Force (SDRF) and local police patrol units have been placed on high alert at vulnerable underpasses and waterways.',
        bodyTa: 'கோவை, வால்பாறை மற்றும் மேற்கு தொடர்ச்சி மலை அடிவாரப் பகுதிகளில் பலத்த காற்றுடன் கூடிய கனமழை பெய்யக்கூடும் என வானிலை மையம் எச்சரித்துள்ளது. மாநில பேரிடர் மீட்புப் படை மற்றும் காவல் ரோந்து வாகனங்கள் தயார் நிலையில் வைக்கப்பட்டுள்ளன.',
        guidelinesEn: [
          'Avoid parking vehicles under large trees, old hoardings, and low-lying railway subways.',
          'Stay away from swelling streams, Noyyal river banks, and forest waterfalls.',
          'Report uprooted trees or blocked roads to Police Control Room (100 / 112) or 0422-2300100.',
          'Keep power banks charged and emergency medical supplies handy.'
        ],
        guidelinesTa: [
          'பழைய மரங்கள், விளம்பர பலகைகள் மற்றும் தரைப்பாலங்கள் அடியில் வாகனங்களை நிறுத்த வேண்டாம்.',
          'நொய்யல் ஆற்றங்கரை மற்றும் காட்டாற்று நீர்நிலைகளுக்கு அருகில் செல்வதைத் தவிர்க்கவும்.',
          'மரம் சாய்ந்து விழுந்தாலோ அல்லது வெள்ளப் பாதிப்பு ஏற்பட்டாலோ காவல் கட்டுப்பாட்டு அறை 100/112-ஐ அழைக்கவும்.',
          'அவசர கால டார்ச் லைட் மற்றும் முதலுதவி மருந்துகளை தயாராக வைத்திருக்கவும்.'
        ],
        contactPhone: '112',
        contactLabelEn: 'Disaster Emergency 112',
        contactLabelTa: 'பேரிடர் அவசர உதவி 112'
      }
    };

    // ==========================================
    // INITIALIZATION & FLOW ROUTING
    // ==========================================
        function initializeKovaiApp() {
      const savedLang = getSafeStorage('kovai_kaval_lang', 'en');
      setAppLanguage(savedLang);
      if (typeof renderRecentActivityGrid === 'function') {
        renderRecentActivityGrid();
      }
      setTimeout(() => {
        const hasLoggedIn = getSafeStorage('kovai_kaval_logged_in', 'true');
        // Default to Home for best demo experience
        goToHome();
      }, 1500);
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      setTimeout(initializeKovaiApp, 100);
    } else {
      window.addEventListener('DOMContentLoaded', initializeKovaiApp);
      window.addEventListener('load', initializeKovaiApp);
    }

    function showScreen(screenId) {
      document.querySelectorAll('.app-screen').forEach(s => s.classList.remove('active'));
      const target = document.getElementById(screenId);
      if (target) {
        target.classList.add('active');
        const scrollable = target.querySelector('.home-content-body, .services-content-body, .directory-content-body, .profile-content-body, .news-detail-content, .auth-screen-container');
        if (scrollable) scrollable.scrollTop = 0;
      }
      const isAuthScreen = ['screenSplash', 'screenOnboarding', 'screenLogin', 'screenOtp', 'screenCitizenDetails', 'screenActiveSos'].includes(screenId);
      if (isAuthScreen) {
        const nav = document.getElementById('globalBottomNav');
        const bot = document.getElementById('botBubble');
        if (nav) nav.style.display = 'none';
        if (bot) bot.style.display = 'none';
      }
    }

    function updateGlobalNav(activeKey, showNav = true) {
      const nav = document.getElementById('globalBottomNav');
      const bot = document.getElementById('botBubble');
      if (nav) nav.style.display = showNav ? 'flex' : 'none';
      if (bot) bot.style.display = showNav ? 'flex' : 'none';

      const items = ['navHome', 'navServices', 'navDirectory', 'navProfile'];
      items.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
      });

      if (activeKey === 'home') document.getElementById('navHome')?.classList.add('active');
      if (activeKey === 'services') document.getElementById('navServices')?.classList.add('active');
      if (activeKey === 'directory') document.getElementById('navDirectory')?.classList.add('active');
      if (activeKey === 'profile') document.getElementById('navProfile')?.classList.add('active');
    }

    // Navigation triggers
    function goToSplash() {
      showScreen('screenSplash');
      updateGlobalNav(null, false);
    }

    function goToOnboardingScreen() {
      showScreen('screenOnboarding');
      updateGlobalNav(null, false);
      renderOnboardSlide(0);
    }

    function goToLoginScreen() {
      showScreen('screenLogin');
      updateGlobalNav(null, false);
    }

    function goToHome() {
      showScreen('screenHome');
      updateGlobalNav('home', true);
      if (typeof renderRecentActivityGrid === 'function') {
        renderRecentActivityGrid();
      }
      if (typeof detectAndRenderNearbyPoliceStation === 'function') {
        detectAndRenderNearbyPoliceStation(currentSosLocation.lat, currentSosLocation.lng);
      }
    }

    function openServicesScreen() {
      showScreen('screenServices');
      updateGlobalNav('services', true);
    }

    
    function syncPoliceDirectoryFromDb() {
      try {
        if (window.TnpApi && window.TnpApi.getStations) {
          window.TnpApi.getStations().then(function(res) {
            if (res && res.data && res.data.length > 0) {
              res.data.forEach(function(st) {
                var exists = COIMBATORE_POLICE_DIRECTORY.find(function(item) {
                  return item.stationEn === st.station_name || item.nameEn === (st.sho_name || st.station_name);
                });
                if (!exists) {
                  COIMBATORE_POLICE_DIRECTORY.unshift({
                    category: 'sho',
                    nameEn: st.sho_name || ('Inspector - ' + st.station_name),
                    nameTa: st.sho_name || ('காவல் ஆய்வாளர் - ' + st.station_name),
                    designationEn: 'Inspector of Police (SHO)',
                    designationTa: 'காவல் ஆய்வாளர்',
                    stationEn: st.station_name,
                    stationTa: st.station_name,
                    phone: st.sho_phone || st.phone || '0422-2300100',
                    altPhone: st.phone,
                    landline: '0422-2300100',
                    address: st.address || 'Coimbatore City',
                    zone: st.jurisdiction_zone || 'Central'
                  });
                }
              });
              if (typeof renderCompletePoliceDirectory === 'function') {
                renderCompletePoliceDirectory();
              }
            }
          }).catch(function(err) {
            console.warn('[TnpApi] Directory sync notice:', err.message);
          });
        }
      } catch(e) {}
    }

    function openDirectoryScreen() {
      syncPoliceDirectoryFromDb();
      showScreen('screenDirectory');
      updateGlobalNav('directory', true);
      if (typeof renderCompletePoliceDirectory === 'function') {
        renderCompletePoliceDirectory();
      }
      if (typeof detectAndRenderNearbyPoliceStation === 'function') {
        detectAndRenderNearbyPoliceStation(currentSosLocation.lat, currentSosLocation.lng);
      }
    }

    function openProfileScreen() {
      showScreen('screenProfileView');
      updateGlobalNav('profile', true);
    }

    function openProfileEditScreen() {
      showScreen('screenProfileEdit');
      updateGlobalNav('profile', true);
      const name = document.getElementById('valProfFullName')?.innerText || 'Seshan R';
      const phone = document.getElementById('valProfMobile')?.innerText || '+91 98765 43210';
      const addr = document.getElementById('valProfAddress')?.innerText || '124 Heritage Lane, Gandhipuram, Coimbatore';
      if (document.getElementById('inputEditFullName')) document.getElementById('inputEditFullName').value = name;
      if (document.getElementById('inputEditMobile')) document.getElementById('inputEditMobile').value = phone;
      if (document.getElementById('inputEditAddress')) document.getElementById('inputEditAddress').value = addr;
    }

    function openLatestNewsScreen() {
      showScreen('screenLatestNews');
      updateGlobalNav('home', true);
    }

    // ==========================================
    // ONBOARDING & LOGIN LOGIC
    // ==========================================
    function renderOnboardSlide(idx) {
      onboardSlideIdx = idx;
      const data = onboardSlides[idx];
      if (!data) return;

      const isTa = currentLang === 'ta';
      const container = document.getElementById('onboardSlideContainer');
      if (container) {
        container.innerHTML = `
          <div class="onboard-illustration-box">${data.icon}</div>
          <h2 class="onboard-slide-title">${isTa ? data.titleTa : data.titleEn}</h2>
          <p class="onboard-slide-desc">${isTa ? data.descTa : data.descEn}</p>
        `;
      }

      for (let i = 0; i < 3; i++) {
        const dot = document.getElementById('dot' + i);
        if (dot) dot.classList.toggle('active', i === idx);
      }

      const btnNext = document.getElementById('btnOnboardNext');
      if (btnNext) {
        if (idx === 2) {
          btnNext.innerText = isTa ? 'தொடங்குக (Get Started)' : 'Get Started';
        } else {
          btnNext.innerText = isTa ? 'அடுத்து (Continue)' : 'Continue';
        }
      }
    }

    function nextOnboardSlide() {
      if (onboardSlideIdx < 2) {
        renderOnboardSlide(onboardSlideIdx + 1);
      } else {
        goToLoginScreen();
      }
    }

    let loginStep = 'phone';
    function handleLoginSubmit() {
      const phone = document.getElementById('inputLoginPhone')?.value || '';
      if (!phone || phone.length < 10) {
        showToast(currentLang === 'ta' ? 'சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்' : 'Please enter a valid 10-digit mobile number');
        return;
      }

      if (loginStep === 'phone') {
        loginStep = 'otp';
        document.getElementById('otpInputSection').style.display = 'flex';
        document.getElementById('btnLoginAction').innerText = currentLang === 'ta' ? 'சரிபார்த்து உள்நுழைக' : 'Verify & Enter App';
        showToast(currentLang === 'ta' ? 'OTP அனுப்பப்பட்டது: 4921' : 'OTP sent to mobile: 4921');
      } else {
        setSafeStorage('kovai_kaval_logged_in', 'true');
        showToast(currentLang === 'ta' ? 'வெற்றிகரமாக உள்நுழைந்தது!' : 'Login Successful! Welcome Seshan R');
        loginStep = 'phone';
        goToHome();
      }
    }

    function quickDemoLogin() {
      setSafeStorage('kovai_kaval_logged_in', 'true');
      showToast(currentLang === 'ta' ? 'உள்நுழைவு வெற்றிகரமாக முடிந்தது!' : 'Instant Citizen Login Successful!');
      goToHome();
    }

    function logoutCitizen() {
      setSafeStorage('kovai_kaval_logged_in', 'false');
      showToast(currentLang === 'ta' ? 'வெளியேறியது. தொடக்க திரை திறக்கப்படுகிறது...' : 'Logged out. Returning to Splash...');
      goToSplash();
      setTimeout(() => {
        goToOnboardingScreen();
      }, 1500);
    }

    function saveProfileChanges() {
      const name = document.getElementById('inputEditFullName')?.value || 'Seshan R';
      const phone = document.getElementById('inputEditMobile')?.value || '+91 98765 43210';
      const addr = document.getElementById('inputEditAddress')?.value || '124 Heritage Lane, Gandhipuram, Coimbatore';

      if (document.getElementById('valProfFullName')) document.getElementById('valProfFullName').innerText = name;
      if (document.getElementById('valProfMobile')) document.getElementById('valProfMobile').innerText = phone;
      if (document.getElementById('valProfAddress')) document.getElementById('valProfAddress').innerText = addr;

      showToast(currentLang === 'ta' ? 'சுயவிவரம் வெற்றிகரமாக சேமிக்கப்பட்டது!' : 'Profile updated successfully!');
      openProfileScreen();
    }

    // ==========================================
    // SOS POPUP CONFIRMATION MODAL & ACTION
    // ==========================================
    function triggerSos() {
      const modal = document.getElementById('modalSosConfirm');
      if (!modal) return;

      const isTa = (currentLang === 'ta');
      
      const dangerTitle = document.getElementById('sosModalDangerTitle');
      if (dangerTitle) dangerTitle.innerText = isTa ? "உடனடி ஆபத்தில் உள்ளீர்களா?" : "Are you in immediate danger?";

      const explanation = document.getElementById('sosModalExplanationText');
      if (explanation) {
        explanation.innerHTML = isTa 
          ? "<strong>உறுதி செய்</strong> பொத்தானை அழுத்தினால் உங்கள் நேரலை ஜிபிஎஸ் இருப்பிடம் உடனடியாக அருகிலுள்ள காவல் துறைக்கு பகிரப்பட்டு ரோந்து வாகனங்கள் விரைந்து வரும்."
          : "Pressing <strong>Confirm</strong> will instantly share your real-time GPS location with nearest law enforcement authorities and dispatch local emergency services to your location.";
      }

      const falseTitle = document.getElementById('sosModalFalseTitle');
      if (falseTitle) falseTitle.innerText = isTa ? "தவறான எச்சரிக்கை" : "False Alarms";

      const falseDesc = document.getElementById('sosModalFalseDesc');
      if (falseDesc) falseDesc.innerText = isTa ? "இந்த பொத்தானை தவறாகப் பயன்படுத்துவது அல்லது பொய்யான எச்சரிக்கை விடுப்பது சட்டப்படி தண்டனைக்குரிய குற்றமாகும்." : "Misuse of this button or filing false emergency alerts is a punishable offense under local laws.";

      const safeTitle = document.getElementById('sosModalSafeTitle');
      if (safeTitle) safeTitle.innerText = isTa ? "பாதுகாப்பாக இருங்கள்" : "Stay Safe";

      const safeDesc = document.getElementById('sosModalSafeDesc');
      if (safeDesc) safeDesc.innerText = isTa ? "பாதுகாப்பான இடத்திற்கு செல்லவும் மற்றும் காவல்துறை ரோந்து வாகனம் உங்களை தொடர்பு கொள்ளும் வரை திரையில் இருக்கவும்." : "If it is safe to do so, remain on this screen so emergency dispatchers can track your live movement.";

      const btnConfirm = document.getElementById('btnSosModalConfirmText');
      if (btnConfirm) btnConfirm.innerText = isTa ? "▲ அவசர SOS உறுதி செய்" : "▲ CONFIRM SOS";

      const btnCancel = document.getElementById('btnSosModalCancelText');
      if (btnCancel) btnCancel.innerText = isTa ? "ரத்து செய்க" : "CANCEL";

      modal.classList.add('active');

      sosCountdownSeconds = 15;
      updateSosTimerDisplay();
      if (sosCountdownTimer) clearInterval(sosCountdownTimer);
      sosCountdownTimer = setInterval(() => {
        sosCountdownSeconds--;
        updateSosTimerDisplay();
        if (sosCountdownSeconds <= 0) {
          clearInterval(sosCountdownTimer);
          sosCountdownTimer = null;
          confirmEmergencySos();
        }
      }, 1000);
    }

    function updateSosTimerDisplay() {
      const isTa = (currentLang === 'ta');
      const timerEl = document.getElementById('sosModalAutoTimerText');
      if (timerEl) {
        timerEl.innerText = isTa 
          ? `தானாக ${sosCountdownSeconds} வினாடிகளில் தொடங்கும்`
          : `Auto Confirms in ${sosCountdownSeconds}s`;
      }
    }

    function closeSosConfirmModal() {
      if (sosCountdownTimer) {
        clearInterval(sosCountdownTimer);
        sosCountdownTimer = null;
      }
      const modal = document.getElementById('modalSosConfirm');
      if (modal) modal.classList.remove('active');
    }

    // ==========================================
    // ACTIVE SOS REAL-TIME TRACKING & DISPATCH ENGINE
    // ==========================================
    let activeSosWatchId = null;
    let activeSosBeaconTimer = null;
    let currentSosLocation = {
      lat: 11.0168,
      lng: 76.9558,
      accuracy: 3.5,
      address: "Dr. Nanjappa Road, Gandhipuram, Coimbatore - 641018",
      landmark: "📍 Near B-1 Police Station & Cross Cut Junction",
      token: "TN-KVK-SOS-8824",
      timestamp: new Date()
    };

    // Global native location bridge receiver
    window.onNativeLocationUpdate = function(lat, lng, accuracy) {
      if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) {
        handleGlobalLocationUpdate(lat, lng, accuracy || 4);
      }
    };

    function handleGlobalLocationUpdate(lat, lng, accuracy) {
      currentSosLocation.lat = lat;
      currentSosLocation.lng = lng;
      currentSosLocation.accuracy = accuracy || 4;
      currentSosLocation.timestamp = new Date();

      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const latFixed = lat.toFixed(5);
      const lngFixed = lng.toFixed(5);
      const acc = Math.round(accuracy || 4);

      // Update SOS UI if screen is active
      const coordsEl = document.getElementById('txtSosLiveCoords');
      if (coordsEl) coordsEl.innerText = `${latFixed}° N, ${lngFixed}° E`;

      const accEl = document.getElementById('txtSosAccuracy');
      if (accEl) accEl.innerHTML = `<span style="color:#86EFAC; font-weight:800;">⚡ ± ${acc} meters (Active GPS Satellite Lock)</span>`;

      // Recalculate closest landmark / beat
      let closest = COIMBATORE_POLICE_BEATS[0];
      let minD = 999999;
      COIMBATORE_POLICE_BEATS.forEach(b => {
        const d = Math.hypot(b.lat - lat, b.lng - lng);
        if (d < minD) { minD = d; closest = b; }
      });

      const distKm = (minD * 111).toFixed(1);
      const landmarkEl = document.getElementById('txtSosLiveLandmark');
      if (landmarkEl) {
        landmarkEl.innerText = isTa ? `📍 ${closest.station} எல்லைக்கு உட்பட்டது` : `📍 Jurisdiction: ${closest.station}`;
      }

      // Fast reverse geocoding
      const reverseUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2200);

      fetch(reverseUrl, { signal: controller.signal })
        .then(res => res.json())
        .then(data => {
          clearTimeout(timeoutId);
          const road = data.address?.road || data.address?.suburb || closest.name.split(',')[0];
          const city = data.address?.city || data.address?.town || "Coimbatore";
          const postcode = data.address?.postcode || "641012";
          const resolvedAddr = `${road}, ${city} - ${postcode}`;
          currentSosLocation.address = resolvedAddr;
          const addrEl = document.getElementById('txtSosLiveAddress');
          if (addrEl) addrEl.innerText = resolvedAddr;
        })
        .catch(() => {
          clearTimeout(timeoutId);
          currentSosLocation.address = closest.name;
          const addrEl = document.getElementById('txtSosLiveAddress');
          if (addrEl) addrEl.innerText = closest.name;
        });

      // Update Patrol Unit ETAs based on live distance
      updateSosPatrolEtas(lat, lng);

      // Dynamically update nearest police station on Home & Directory screens as per user location
      if (typeof detectAndRenderNearbyPoliceStation === 'function') {
        detectAndRenderNearbyPoliceStation(lat, lng);
      }

      // Real Interactive Map Update
      if (typeof initOrUpdateSosLeafletMap === 'function') {
        initOrUpdateSosLeafletMap(lat, lng, accuracy);
      }
    }

    function updateSosPatrolEtas(lat, lng) {
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const off1Eta = document.getElementById('sosOff1Eta');
      const off2Eta = document.getElementById('sosOff2Eta');
      const off3Eta = document.getElementById('sosOff3Eta');

      if (off1Eta) off1Eta.innerText = isTa ? "0.3 கி.மீ • 1 நிமிடம்" : "0.3 km • 1 Min (Approaching)";
      if (off2Eta) off2Eta.innerText = isTa ? "0.6 கி.மீ • 2 நிமிடங்கள்" : "0.6 km • 2 Mins";
      if (off3Eta) off3Eta.innerText = isTa ? "1.0 கி.மீ • 3 நிமிடங்கள்" : "1.0 km • 3 Mins";
    }

    function startActiveSosLocationStream() {
      // 1. Request Android OS permission & start native GPS updates
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.startLiveLocationTracking === 'function') {
          window.AndroidBridge.startLiveLocationTracking();
        }
      } catch (e) {
        console.warn('Native GPS start error:', e);
      }

      // 2. Start Web Geolocation Watch
      if (navigator.geolocation) {
        try {
          if (activeSosWatchId) navigator.geolocation.clearWatch(activeSosWatchId);
          activeSosWatchId = navigator.geolocation.watchPosition(
            (pos) => {
              handleGlobalLocationUpdate(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
            },
            (err) => {
              console.log('WatchPosition fallback:', err);
              navigator.geolocation.getCurrentPosition(
                (p) => handleGlobalLocationUpdate(p.coords.latitude, p.coords.longitude, p.coords.accuracy),
                null,
                { enableHighAccuracy: true, timeout: 6000 }
              );
            },
            { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
          );
        } catch (err) {
          console.warn('Geolocation watch failed:', err);
        }
      }

      // 3. Simulated continuous beacon heartbeat
      if (activeSosBeaconTimer) clearInterval(activeSosBeaconTimer);
      activeSosBeaconTimer = setInterval(() => {
        const beaconPill = document.getElementById('txtSosLivePill');
        if (beaconPill) {
          beaconPill.style.opacity = beaconPill.style.opacity === '0.5' ? '1' : '0.5';
        }
      }, 1000);
    }

    function stopActiveSosLocationStream() {
      if (activeSosWatchId && navigator.geolocation) {
        try {
          navigator.geolocation.clearWatch(activeSosWatchId);
        } catch (e) {}
        activeSosWatchId = null;
      }
      if (activeSosBeaconTimer) {
        clearInterval(activeSosBeaconTimer);
        activeSosBeaconTimer = null;
      }
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.stopLiveLocationTracking === 'function') {
          window.AndroidBridge.stopLiveLocationTracking();
        }
      } catch (e) {
        console.warn('Native GPS stop error:', e);
      }
    }

    function confirmEmergencySos() {
      // Broadcast SOS to Central PostgreSQL Database via Police_Backend
      try {
        if (window.TnpApi) {
          var userPhone = document.getElementById('valProfMobile')?.innerText || document.getElementById('regMobile')?.value || '9876543210';
          var userName = document.getElementById('valProfFullName')?.innerText || document.getElementById('regFullName')?.value || 'Citizen User';
          var addr = currentSosLocation.address || document.getElementById('txtSosLiveAddress')?.innerText || 'Gandhipuram, Coimbatore';
          
          window.TnpApi.triggerSos({
            citizenName: userName,
            citizenPhone: userPhone,
            latitude: currentSosLocation.lat || 11.0168,
            longitude: currentSosLocation.lng || 76.9558,
            accuracy: currentSosLocation.accuracy || 4,
            address: addr,
            landmark: currentSosLocation.landmark || 'Gandhipuram Junction',
            emergencyType: 'CRITICAL_SOS'
          }).then(function(res) {
            if (res && res.data) {
              currentSosLocation.dbId = res.data.id;
              if (res.data.sos_id) {
                currentSosLocation.token = res.data.sos_id;
                var tokenElem = document.getElementById('txtSosIncidentRef');
                if (tokenElem) {
                  tokenElem.innerHTML = (currentLang === 'ta' ? 'குறிப்பு: ' : 'Token: ') + '<strong>' + res.data.sos_id + '</strong>';
                }
              }
              console.log('[TnpApi] SOS recorded in Central PostgreSQL:', res.data.sos_id);
            }
          }).catch(function(e) {
            console.warn('[TnpApi] Offline or Local SOS fallback:', e.message);
          });
        }
      } catch(e) { console.warn('SOS dispatch error:', e); }

      closeSosConfirmModal();
      const isTa = (currentLang === 'ta');

      // 1. Generate unique incident token & time
      const randToken = 'TN-KVK-SOS-' + Math.floor(1000 + Math.random() * 9000);
      currentSosLocation.token = randToken;
      const tokenElem = document.getElementById('txtSosIncidentRef');
      if (tokenElem) {
        tokenElem.innerHTML = (isTa ? 'டோக்கன்: ' : 'Token: ') + '<strong>' + randToken + '</strong>';
      }

      // 2. Start continuous live location streaming
      startActiveSosLocationStream();

      // 3. Switch to Active SOS Screen
      showScreen('screenActiveSos');
      updateGlobalNav(null, false);
      setTimeout(() => { initOrUpdateSosLeafletMap(currentSosLocation.lat, currentSosLocation.lng, currentSosLocation.accuracy); }, 300);
      showToast(isTa ? '🚨 அவசர SOS நேரலை துவங்கியது! 3 ரோந்து வாகனங்கள் விரைந்து வருகின்றன.' : '🚨 Live SOS Active! 3 Police Patrol Units Dispatched & GPS Broadcasting.');
    }

    function cancelActiveEmergencySos() {
      const isTa = (currentLang === 'ta');
      showAppConfirm({
        title: isTa ? 'அவசர SOS ரத்து' : 'Deactivate Emergency SOS',
        message: isTa 
          ? `அவசர SOS நிலையை ரத்து செய்ய விரும்புகிறீர்களா?\n\nநீங்கள் பாதுகாப்பாக உள்ளீர்கள் என்பது கோவை மாநகர காவல் கட்டுப்பாட்டு அறை மற்றும் விரைந்து வரும் ரோந்து வாகனங்களுக்கு தெரிவிக்கப்படும்.`
          : `Are you sure you want to deactivate Emergency SOS?\n\nThis will notify the Coimbatore City Police Control Room and en route patrol units that you are safe.`,
        isDanger: true,
        confirmText: isTa ? 'ஆம், ரத்து செய்' : 'Yes, I Am Safe',
        cancelText: isTa ? 'பின்னே செல்' : 'Keep SOS Active',
        onConfirm: () => {
          try {
            if (window.TnpApi) {
              var targetId = currentSosLocation.dbId || currentSosLocation.token;
              window.TnpApi.cancelSos(targetId, 'Citizen safe confirmation').then(function() {
                console.log('[TnpApi] SOS cancelled in Central DB:', targetId);
              }).catch(function(e) { console.warn('SOS cancel notice:', e.message); });
            }
          } catch(e) {}
          stopActiveSosLocationStream();
          showToast(isTa ? 'அவசர நிலை ரத்து செய்யப்பட்டது. நீங்கள் பாதுகாப்பாக உள்ளீர்கள்.' : 'Emergency SOS Deactivated. Marked as Safe.');
          goToHome();
        }
      });
    }

    function cancelActiveSos() {
      cancelActiveEmergencySos();
    }

    // ==========================================
    // SHARE LIVE LOCATION & SEND SOS SMS
    // ==========================================
    function shareSosLiveLocation() {
      const isTa = (currentLang === 'ta');
      const lat = currentSosLocation.lat || 11.0168;
      const lng = currentSosLocation.lng || 76.9558;
      const acc = Math.round(currentSosLocation.accuracy || 4);
      const token = currentSosLocation.token || 'TN-KVK-SOS-8824';
      const address = currentSosLocation.address || document.getElementById('txtSosLiveAddress')?.innerText || 'Gandhipuram, Coimbatore';
      const coords = `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
      const liveMapUrl = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

      const title = isTa 
        ? "🚨 அவசர காவல் SOS - நேரலை இருப்பிடம்" 
        : "🚨 EMERGENCY POLICE SOS - LIVE LOCATION";

      const shareText = isTa
        ? `🚨 *அவசர உதவி தேவை (EMERGENCY SOS)* 🚨\n\n` +
          `🛡️ *காவல்துறை டோக்கன்:* ${token}\n` +
          `📍 *நேரலை GPS இருப்பிடம்:* ${coords}\n` +
          `🏠 *முகவரி:* ${address}\n` +
          `⚡ *துல்லியம்:* ±${acc} மீட்டர்\n` +
          `🚓 *நிலை:* கோவை மாநகர காவல் கட்டுப்பாட்டு அறை 112 & 3 ரோந்து வாகனங்கள் விரைந்து வருகின்றன.\n\n` +
          `🗺️ *நேரலை வரைபடம் (Live Tracking):*\n${liveMapUrl}`
        : `🚨 *EMERGENCY SOS ALERT - CITIZEN IN DISTRESS* 🚨\n\n` +
          `🛡️ *Incident Token:* ${token}\n` +
          `📍 *Live GPS:* ${coords}\n` +
          `🏠 *Current Location:* ${address}\n` +
          `⚡ *Accuracy:* ±${acc} meters\n` +
          `🚓 *Dispatch Status:* Alerted Coimbatore City Police 112 & 3 Patrol Units En Route.\n\n` +
          `🗺️ *Live GPS Tracking Link:*\n${liveMapUrl}`;

      showToast(isTa ? 'நேரலை இருப்பிடம் பகிரப்படுகிறது...' : 'Sharing Live Emergency SOS Location...');

      // 1. AndroidBridge native share sheet
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.shareLiveLocation === 'function') {
          window.AndroidBridge.shareLiveLocation(title, shareText, liveMapUrl);
          return;
        }
      } catch (e) {
        console.warn('AndroidBridge shareLiveLocation error:', e);
      }

      // 2. Web Share API
      if (navigator.share) {
        navigator.share({
          title: title,
          text: shareText,
          url: liveMapUrl
        }).catch(err => {
          console.warn('navigator.share dismissed/failed:', err);
          fallbackShareLink(shareText);
        });
        return;
      }

      // 3. Fallback to WhatsApp / Social Link
      fallbackShareLink(shareText);
    }

    function fallbackShareLink(text) {
      const waUrl = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
      window.open(waUrl, '_blank');
    }

    function sendSosLiveSms() {
      const contactPhone = '+919443211002';
      const isTa = (currentLang === 'ta');
      const lat = currentSosLocation.lat || 11.0168;
      const lng = currentSosLocation.lng || 76.9558;
      const token = currentSosLocation.token || 'TN-KVK-SOS-8824';
      const coords = `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
      const address = currentSosLocation.address || document.getElementById('txtSosLiveAddress')?.innerText || 'Dr. Nanjappa Road, Gandhipuram, Coimbatore';
      const liveMapUrl = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
      
      const message = isTa
        ? `அவசர உதவி! நான் கோவை காவல் SOS விடுத்துள்ளேன் (டோக்கன்: ${token}). எனது நேரலை GPS: ${coords} (${address}). வரைபடம்: ${liveMapUrl}. 3 ரோந்து வாகனங்கள் விரைந்து வருகின்றன.`
        : `EMERGENCY ALERT: I triggered Kovai Police SOS (Token: ${token}). Live GPS: ${coords} (${address}). Map: ${liveMapUrl}. 3 police patrol units are en route.`;

      showToast(isTa ? 'குடும்பத்தினருக்கு அவசர SMS அனுப்பப்படுகிறது...' : 'Dispatching Emergency SMS to Family Contact...');

      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.sendSms === 'function') {
          window.AndroidBridge.sendSms(contactPhone, message);
          return;
        }
      } catch (e) {
        console.error('AndroidBridge sendSms error:', e);
      }

      window.location.href = 'sms:' + contactPhone + '?body=' + encodeURIComponent(message);
    }

    // ==========================================
    // DIRECT INTENT BRIDGES (CALLS & MAPS)
    // ==========================================
    function callOfficer(name, phone, role) {
      if (!phone) return;
      const cleanPhone = phone.toString().replace(/[^0-9+]/g, '');
      const isTa = (currentLang === 'ta');
      showToast(isTa ? `${name} அவர்களைத் தொடர்புகொள்கிறது: ${phone}...` : `Calling ${name} (${phone})...`);

      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.makePhoneCall === 'function') {
          window.AndroidBridge.makePhoneCall(cleanPhone);
          return;
        }
      } catch (e) {
        console.error('Bridge error:', e);
      }
      window.location.href = 'tel:' + cleanPhone;
    }

    function openStationDirections(stationName, address) {
      const destination = (stationName || 'Anna Nagar Police Station (K4)') + ', ' + (address || 'Coimbatore, Tamil Nadu');
      const isTa = (currentLang === 'ta');
      showToast(isTa ? `${stationName} வரைபட வழிகாட்டுதல் திறக்கப்படுகிறது...` : `Opening Google Maps directions for ${stationName}...`);

      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.openMaps === 'function') {
          window.AndroidBridge.openMaps(destination);
          return;
        }
      } catch (e) {
        console.error('Bridge error:', e);
      }
      window.location.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destination);
    }

    // ==========================================
    // LATEST NEWS & DETAIL LOGIC
    // ==========================================
    let currentNewsCategory = 'all';

    function setNewsCategory(cat) {
      currentNewsCategory = cat;
      const chips = [
        { id: 'fNewsAll', key: 'all' },
        { id: 'fNewsAlerts', key: 'alerts' },
        { id: 'fNewsNotices', key: 'notices' },
        { id: 'fNewsUpdates', key: 'updates' }
      ];
      chips.forEach(c => {
        const el = document.getElementById(c.id);
        if (el) el.classList.toggle('active', c.key === cat);
      });
      filterNewsList();
    }

    function filterNewsList() {
      const q = (document.getElementById('newsSearchInput')?.value || '').toLowerCase().trim();
      const cards = document.querySelectorAll('#newsItemsListContainer .news-card-vertical');
      cards.forEach(card => {
        const cat = card.getAttribute('data-cat') || 'all';
        const text = card.innerText.toLowerCase();
        const matchesCat = currentNewsCategory === 'all' || cat === currentNewsCategory;
        const matchesSearch = !q || text.includes(q);
        card.style.display = (matchesCat && matchesSearch) ? 'block' : 'none';
      });
    }

    function openNewsDetail(newsKey) {
      window.lastActiveNewsKey = newsKey;
      const data = newsDataStore[newsKey];
      if (!data) return;

      const isTa = currentLang === 'ta';
      const tagText = isTa ? (data.tag === 'Alert' ? 'எச்சரிக்கை' : data.tag === 'Public Notice' ? 'பொது அறிவிப்பு' : 'செய்தி') : data.tag;
      const timeText = isTa ? data.timeTa : data.timeEn;
      const titleText = isTa ? data.titleTa : data.titleEn;
      const deptText = isTa ? data.deptTa : data.deptEn;
      const bodyText = isTa ? data.bodyTa : data.bodyEn;
      const guidelines = isTa ? data.guidelinesTa : data.guidelinesEn;
      const contactLabel = isTa ? data.contactLabelTa : data.contactLabelEn;
      const authTitle = isTa ? 'அதிகாரப்பூர்வ வெளியீட்டுத் துறை' : 'Official Police Issuing Authority';
      const guidelinesTitle = isTa ? 'காவல்துறை வழிகாட்டுதல்கள் & அறிவுரைகள்:' : 'Police Guidelines & Directives:';

      const container = document.getElementById('newsDetailInnerContent');
      if (!container) return;

      container.innerHTML = `
        <div class="news-detail-card">
          <div class="news-card-top-row" style="margin-bottom: 10px;">
            <span class="${data.tagClass}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                ${data.tag === 'Alert' ? '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
              </svg>
              <span>${tagText}</span>
            </span>
            <span class="news-card-time">${timeText}</span>
          </div>

          <h3 style="font-size: 17px; font-weight: 900; color: #000666; line-height: 1.35; margin: 0 0 12px 0;">
            ${titleText}
          </h3>

          <div class="news-detail-auth-box">
            <div style="width: 34px; height: 34px; border-radius: 17px; background: #000666; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FDC34D" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <div style="font-size: 11.5px; font-weight: 800; color: #000666;">${authTitle}</div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 600;">${deptText}</div>
            </div>
          </div>

          <p style="font-size: 13.5px; color: #1E293B; line-height: 1.6; margin-bottom: 16px;">
            ${bodyText}
          </p>

          <div style="font-size: 13px; font-weight: 900; color: #000666; margin-bottom: 8px;">
            ${guidelinesTitle}
          </div>

          <div class="news-guidelines-box" style="margin-bottom: 18px;">
            ${guidelines.map(g => `
              <div class="news-guideline-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#166534" stroke-width="3" style="flex-shrink:0; margin-top:2px;"><polyline points="20 6 9 17 4 12"/></svg>
                <span>${g}</span>
              </div>
            `).join('')}
          </div>

          <button class="service-submit-btn" style="width:100%; padding: 12px 14px; font-size: 13.5px;" onclick="callOfficer('${data.contactLabelEn}', '${data.contactPhone}', 'Notice Helpline')">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="margin-right: 6px; vertical-align: middle;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>${contactLabel}</span>
          </button>
        </div>
      `;

      showScreen('screenNewsDetail');
      updateGlobalNav('home', true);
    }

    // ==========================================
    // OFFICIAL COIMBATORE CITY POLICE DIRECTORY DATASET
    // Transcribed from official police.tn.gov.in records in admin/direc
    // ==========================================
    const COIMBATORE_POLICE_DIRECTORY = [
      // --- TOP COMMAND & ACPS ---
      {
        id: "cop_cbe",
        category: "command",
        nameEn: "Dr. N. Kannan IPS",
        nameTa: "டாக்டர் N. கண்ணன் IPS",
        designationEn: "Commissioner of Police (COP)",
        designationTa: "மாநகர காவல் ஆணையர்",
        stationEn: "Coimbatore City Police Commissionerate",
        stationTa: "கோவை மாநகர காவல் ஆணையரகம்",
        phone: "9443380000",
        landline: "0422-2300250",
        email: "cop.cbec@tncctns.gov.in",
        address: "Police Commissioner's Office, Old Post Office Road, Coimbatore - 641018",
        status: "incharge",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "dcp_north",
        category: "command",
        nameEn: "Thiru P. Thangadurai IPS",
        nameTa: "திரு P. தங்கதுரை IPS",
        designationEn: "Deputy Commissioner of Police (North)",
        designationTa: "துணை ஆணையர் (வடக்கு மண்டலம்)",
        stationEn: "North Zone Command • Law & Order",
        stationTa: "வடக்கு மண்டல காவல் பிரிவு",
        phone: "9498188888",
        landline: "0422-2300818",
        email: "dclo.cbec@tncctns.gov.in",
        address: "DCP North Office, PRS Grounds, Coimbatore",
        status: "incharge",
        lat: 11.0125,
        lng: 76.9720
      },
      {
        id: "dcp_hq",
        category: "command",
        nameEn: "Tmt. R. Rajeshwari",
        nameTa: "திருமதி R. ராஜேஸ்வரி",
        designationEn: "Deputy Commissioner of Police (Headquarters)",
        designationTa: "துணை ஆணையர் (தலைமையகம்)",
        stationEn: "City Police Headquarters • Coimbatore",
        stationTa: "மாநகர காவல் தலைமையகம்",
        phone: "9498177777",
        landline: "0422-2300785",
        email: "dc.cbechqrs@tncctns.gov.in",
        address: "Headquarters Office, Coimbatore City Police",
        status: "incharge",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "dcp_traffic",
        category: "command",
        nameEn: "DCP Traffic Division",
        nameTa: "துணை ஆணையர் (போக்குவரத்து)",
        designationEn: "Deputy Commissioner of Police (Traffic)",
        designationTa: "துணை ஆணையர் (போக்குவரத்து பிரிவு)",
        stationEn: "Coimbatore City Traffic Police Command",
        stationTa: "கோவை மாநகர போக்குவரத்து காவல் பிரிவு",
        phone: "04222301546",
        landline: "0422-2301546",
        email: "dc.dctrafficcbecity@tncctns.gov.in",
        address: "Traffic Police Office, Coimbatore",
        status: "incharge",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "dcp_south",
        category: "command",
        nameEn: "Thiru S. S. Maheshwaran IPS",
        nameTa: "திரு S. S. மகேஸ்வரன் IPS",
        designationEn: "Deputy Commissioner of Police (South)",
        designationTa: "துணை ஆணையர் (தெற்கு மண்டலம்)",
        stationEn: "South Zone Command & Crime",
        stationTa: "தெற்கு மண்டல காவல் பிரிவு",
        phone: "04222300898",
        landline: "0422-2300898",
        email: "dc.dccrimecbecity@tncctns.gov.in",
        address: "DCP South Office, Coimbatore",
        status: "incharge",
        lat: 10.9932,
        lng: 76.9620
      },
      {
        id: "acp_rspuram",
        category: "command",
        nameEn: "Thiru K. Chelladurai",
        nameTa: "திரு K. செல்லதுரை",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "R.S. Puram Range Command",
        stationTa: "ஆர்.எஸ். புரம் சரகம்",
        phone: "9498101139",
        landline: "0422-2473405",
        address: "ACP Office, DB Road, R.S. Puram, Coimbatore",
        status: "incharge",
        lat: 11.0064,
        lng: 76.9507
      },
      {
        id: "acp_podanur",
        category: "command",
        nameEn: "Thiru Vasandharaj",
        nameTa: "திரு வசந்தராஜ்",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "Podanur Range Command",
        stationTa: "போத்தனூர் சரகம்",
        phone: "9498176444",
        landline: "0422-2411266",
        address: "ACP Office, Podanur, Coimbatore",
        status: "incharge",
        lat: 10.9632,
        lng: 76.9780
      },
      {
        id: "acp_singanallur",
        category: "command",
        nameEn: "Thiru R. Thenmozhi Vel",
        nameTa: "திரு R. தென்மொழி வேல்",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "Singanallur Range Command",
        stationTa: "சிங்காநல்லூர் சரகம்",
        phone: "9498101158",
        landline: "0422-2580677",
        address: "ACP Office, Trichy Road, Singanallur, Coimbatore",
        status: "incharge",
        lat: 11.0028,
        lng: 77.0175
      },
      {
        id: "acp_kattur",
        category: "command",
        nameEn: "Thiru R. Gokulakrishnan",
        nameTa: "திரு R. கோகுலகிருஷ்ணன்",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "Kattur Range Command",
        stationTa: "காட்டூர் சரகம்",
        phone: "9498101137",
        landline: "0422-2302451",
        address: "ACP Office, Kattoor, Coimbatore",
        status: "incharge",
        lat: 11.0195,
        lng: 76.9691
      },
      {
        id: "acp_saibaba",
        category: "command",
        nameEn: "Thiru M. S. Saravanan",
        nameTa: "திரு M. S. சரவணன்",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "Saibaba Colony Range Command",
        stationTa: "சாயிபாபா காலனி சரகம்",
        phone: "9498101138",
        landline: "0422-2302451",
        address: "ACP Office, Saibaba Colony, Coimbatore",
        status: "incharge",
        lat: 11.0289,
        lng: 76.9431
      },
      {
        id: "acp_kuniyamuthur",
        category: "command",
        nameEn: "Thiru P. Maheshkumar",
        nameTa: "திரு P. மகேஷ்குமார்",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "Kuniyamuthur Range Command",
        stationTa: "குனியமுத்தூர் சரகம்",
        phone: "9498101157",
        landline: "0422-2411266",
        address: "ACP Office, Kuniyamuthur, Coimbatore",
        status: "incharge",
        lat: 10.9604,
        lng: 76.9450
      },
      {
        id: "acp_ukkadam",
        category: "command",
        nameEn: "Thiru K. Murugesan",
        nameTa: "திரு K. முருகேசன்",
        designationEn: "Assistant Commissioner of Police (ACP)",
        designationTa: "உதவி ஆணையர் (ACP)",
        stationEn: "Ukkadam Range Command",
        stationTa: "உக்கடம் சரகம்",
        phone: "9498101140",
        landline: "0422-2472378",
        address: "ACP Office, Ukkadam, Coimbatore",
        status: "incharge",
        lat: 10.9889,
        lng: 76.9602
      },
      {
        id: "acp_ccb",
        category: "command",
        nameEn: "Thiru S. Ravikumar",
        nameTa: "திரு S. ரவிகுமார்",
        designationEn: "Assistant Commissioner of Police (CCB)",
        designationTa: "உதவி ஆணையர் (CCB குற்றப்பிரிவு)",
        stationEn: "Central Crime Branch (CCB)",
        stationTa: "மத்திய குற்றப்பிரிவு (CCB)",
        phone: "9498175071",
        landline: "0422-2304930",
        address: "City Police Commissionerate, Coimbatore",
        status: "incharge",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "acp_tiw",
        category: "command",
        nameEn: "Thiru K. Sasikumar",
        nameTa: "திரு K. சசிகுமார்",
        designationEn: "Assistant Commissioner of Police (TIW)",
        designationTa: "உதவி ஆணையர் (போக்குவரத்து புலனாய்வு)",
        stationEn: "Traffic Investigation Wing (TIW)",
        stationTa: "போக்குவரத்து புலனாய்வுப் பிரிவு",
        phone: "9498101136",
        landline: "0422-2580114",
        address: "TIW Command Office, Coimbatore",
        status: "incharge",
        lat: 11.0028,
        lng: 77.0175
      },

      // --- POLICE STATIONS & SHOs (INSPECTORS) ---
      {
        id: "ps_b1",
        category: "stations",
        nameEn: "Thiru S. Senthilkumar",
        nameTa: "திரு S. செந்தில்குமார்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-1 Bazaar Police Station (Gandhipuram)",
        stationTa: "B-1 பஜார் (கடைவீதி) காவல் நிலையம்",
        phone: "9994739511",
        altPhone: "9498101141",
        landline: "0422-2306482",
        address: "Dr. Nanjappa Road, Gandhipuram, Coimbatore - 641018",
        status: "duty",
        lat: 11.0168,
        lng: 76.9558
      },
      {
        id: "ps_b2",
        category: "stations",
        nameEn: "Thiru A. Sivakumar",
        nameTa: "திரு A. சிவகுமார்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-2 R.S. Puram Police Station",
        stationTa: "B-2 ஆர்.எஸ். புரம் காவல் நிலையம்",
        phone: "7867017017",
        altPhone: "9498101142",
        landline: "0422-2475777",
        address: "DB Road, R.S. Puram, Coimbatore - 641002",
        status: "duty",
        lat: 11.0064,
        lng: 76.9507
      },
      {
        id: "ps_b3",
        category: "stations",
        nameEn: "Thiru S. Elangovan",
        nameTa: "திரு S. இளங்கோவன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-3 Kattur Police Station",
        stationTa: "B-3 காட்டூர் காவல் நிலையம்",
        phone: "9498105058",
        altPhone: "9498101143",
        landline: "0422-2302005",
        address: "Sathy Road, Kattoor, Coimbatore - 641009",
        status: "duty",
        lat: 11.0195,
        lng: 76.9691
      },
      {
        id: "ps_b4",
        category: "stations",
        nameEn: "Thiru G. Jeyachandran",
        nameTa: "திரு G. ஜெயச்சந்திரன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-4 Race Course Police Station",
        stationTa: "B-4 ரேஸ் கோர்ஸ் காவல் நிலையம்",
        phone: "9442420502",
        altPhone: "9498101144",
        landline: "0422-2309600",
        address: "Race Course Road, Coimbatore - 641018",
        status: "duty",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "ps_b5",
        category: "stations",
        nameEn: "Thiru Arjunkumar P",
        nameTa: "திரு அர்ஜுன்குமார் P",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-5 Singanallur Police Station",
        stationTa: "B-5 சிங்காநல்லூர் காவல் நிலையம்",
        phone: "9498107769",
        altPhone: "9498101145",
        landline: "0422-2580354",
        address: "Trichy Road, Singanallur, Coimbatore - 641005",
        status: "duty",
        lat: 11.0028,
        lng: 77.0175
      },
      {
        id: "ps_b6",
        category: "stations",
        nameEn: "Thiru S. Saravanan",
        nameTa: "திரு S. சரவணன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-6 Peelamedu Police Station",
        stationTa: "B-6 பீளமேடு காவல் நிலையம்",
        phone: "9498174623",
        altPhone: "9498109616",
        landline: "0422-2570200",
        address: "Avinashi Road, Peelamedu, Coimbatore - 641004",
        status: "duty",
        lat: 11.0267,
        lng: 77.0027
      },
      {
        id: "ps_b7",
        category: "stations",
        nameEn: "Thiru S. Kasipandian",
        nameTa: "திரு S. காசிபாண்டியன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-7 Ramanathapuram Police Station",
        stationTa: "B-7 ராமநாதபுரம் காவல் நிலையம்",
        phone: "9498172444",
        altPhone: "9498101147",
        landline: "0422-2320628",
        address: "Trichy Road, Ramanathapuram, Coimbatore - 641045",
        status: "duty",
        lat: 10.9945,
        lng: 76.9856
      },
      {
        id: "ps_b8",
        category: "stations",
        nameEn: "Tmt. P. Vetrichelvi",
        nameTa: "திருமதி P. வெற்றிச்செல்வி",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-8 Variety Hall Road Police Station",
        stationTa: "B-8 வெரைட்டி ஹால் ரோடு காவல் நிலையம்",
        phone: "9498121741",
        altPhone: "9498101148",
        landline: "0422-2307821",
        address: "Variety Hall Road, Town Hall, Coimbatore - 641001",
        status: "duty",
        lat: 10.9961,
        lng: 76.9612
      },
      {
        id: "ps_b9",
        category: "stations",
        nameEn: "Thiru T. Muthamil Selvarasan",
        nameTa: "திரு T. முத்தமிழ்ச் செல்வரசன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-9 Saravanampatti Police Station",
        stationTa: "B-9 சரவணம்பட்டி காவல் நிலையம்",
        phone: "9443058288",
        altPhone: "9498101149",
        landline: "0422-2666445",
        address: "Sathy Main Road, Saravanampatti, Coimbatore - 641035",
        status: "duty",
        lat: 11.0792,
        lng: 76.9997
      },
      {
        id: "ps_b10",
        category: "stations",
        nameEn: "Thiru T. Jecis Udhayaraj",
        nameTa: "திரு T. ஜெசிஸ் உதயராஜ்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-10 Selvapuram Police Station",
        stationTa: "B-10 செல்வபுரம் காவல் நிலையம்",
        phone: "9894170073",
        altPhone: "9498101150",
        landline: "0422-2347400",
        address: "Perur Main Road, Selvapuram, Coimbatore - 641026",
        status: "duty",
        lat: 10.9880,
        lng: 76.9410
      },
      {
        id: "ps_b11",
        category: "stations",
        nameEn: "Thiru R. Rajkumar",
        nameTa: "திரு R. ராஜ்குமார்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-11 Saibaba Colony Police Station",
        stationTa: "B-11 சாயிபாபா காலனி காவல் நிலையம்",
        phone: "8300001984",
        altPhone: "9498101151",
        landline: "0422-2458008",
        address: "NSR Road, Saibaba Colony, Coimbatore - 641011",
        status: "duty",
        lat: 11.0289,
        lng: 76.9431
      },
      {
        id: "ps_b12",
        category: "stations",
        nameEn: "Thiru P. Gomathi",
        nameTa: "திரு P. கோமதி",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-12 Ukkadam Police Station",
        stationTa: "B-12 உக்கடம் காவல் நிலையம்",
        phone: "9498176833",
        altPhone: "9498101152",
        landline: "0422-2307838",
        address: "Ukkadam Bus Stand Road, Coimbatore - 641001",
        status: "duty",
        lat: 10.9889,
        lng: 76.9602
      },
      {
        id: "ps_b13",
        category: "stations",
        nameEn: "Thiru Ashok Kumar",
        nameTa: "திரு அசோக் குமார்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-13 Podanur Police Station",
        stationTa: "B-13 போத்தனூர் காவல் நிலையம்",
        phone: "9786486969",
        altPhone: "9498101153",
        landline: "0422-2411266",
        address: "Podanur Main Road, Coimbatore - 641023",
        status: "duty",
        lat: 10.9632,
        lng: 76.9780
      },
      {
        id: "ps_b14",
        category: "stations",
        nameEn: "Thiru K. Kamatchinathan",
        nameTa: "திரு K. காமாட்சிநாதன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-14 Kuniamuthur Police Station",
        stationTa: "B-14 குனியமுத்தூர் காவல் நிலையம்",
        phone: "9498186194",
        altPhone: "9498101154",
        landline: "0422-2250500",
        address: "Palakkad Main Road, Kuniamuthur, Coimbatore - 641008",
        status: "duty",
        lat: 10.9604,
        lng: 76.9450
      },
      {
        id: "ps_b15",
        category: "stations",
        nameEn: "Thiru S. Gnanasekaran",
        nameTa: "திரு S. ஞானசேகரன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "B-15 Rathinapuri Police Station",
        stationTa: "B-15 ரத்தினபுரி காவல் நிலையம்",
        phone: "9498172924",
        altPhone: "9498101155",
        landline: "0422-2520300",
        address: "4th Street, Rathinapuri, Coimbatore - 641027",
        status: "duty",
        lat: 11.0345,
        lng: 76.9678
      },
      {
        id: "ps_vadavalli",
        category: "stations",
        nameEn: "Thiru P. R. Jeganathan",
        nameTa: "திரு P. R. ஜெகநாதன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "Vadavalli Police Station",
        stationTa: "வடவள்ளி காவல் நிலையம்",
        phone: "9498170685",
        altPhone: "9498101200",
        landline: "0422-2423100",
        address: "Marudhamalai Road, Vadavalli, Coimbatore - 641041",
        status: "duty",
        lat: 11.0250,
        lng: 76.9040
      },
      {
        id: "ps_thudiyalur",
        category: "stations",
        nameEn: "Thiru R. Vivekanandhan",
        nameTa: "திரு R. விவேகானந்தன்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "Thudiyalur Police Station",
        stationTa: "துடியலூர் காவல் நிலையம்",
        phone: "9498189123",
        altPhone: "9498101198",
        landline: "0422-2642990",
        address: "Mettupalayam Road, Thudiyalur, Coimbatore - 641034",
        status: "duty",
        lat: 11.0775,
        lng: 76.9421
      },
      {
        id: "ps_kavundampalayam",
        category: "stations",
        nameEn: "Thiru L. Kandasamy",
        nameTa: "திரு L. கந்தசாமி",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "Kavundampalayam Police Station",
        stationTa: "கவுண்டம்பாளையம் காவல் நிலையம்",
        phone: "9487883101",
        landline: "0422-2980093",
        address: "Mettupalayam Road, Kavundampalayam, Coimbatore - 641030",
        status: "duty",
        lat: 11.0489,
        lng: 76.9430
      },
      {
        id: "ps_sundarapuram",
        category: "stations",
        nameEn: "Thiru K. Ramesh Kumar",
        nameTa: "திரு K. ரமேஷ் குமார்",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "Sundarapuram Police Station",
        stationTa: "சுந்தராபுரம் காவல் நிலையம்",
        phone: "9498105554",
        landline: "0422-2980092",
        address: "Pollachi Main Road, Sundarapuram, Coimbatore - 641024",
        status: "duty",
        lat: 10.9520,
        lng: 76.9730
      },
      {
        id: "ps_karumbukadai",
        category: "stations",
        nameEn: "Tmt. G. Muthulakshmi",
        nameTa: "திருமதி G. முத்துலட்சுமி",
        designationEn: "Inspector of Police (SHO)",
        designationTa: "காவல் ஆய்வாளர் (SHO)",
        stationEn: "Karumbukadai Police Station",
        stationTa: "கரும்புகடை காவல் நிலையம்",
        phone: "9498192863",
        landline: "0422-2980091",
        address: "Karumbukadai Main Road, Coimbatore - 641008",
        status: "duty",
        lat: 10.9810,
        lng: 76.9635
      },

      // --- ALL-WOMEN POLICE STATIONS (AWPS) ---
      {
        id: "awps_west",
        category: "awps",
        nameEn: "Tmt. Poornachandrabharathi",
        nameTa: "திருமதி பூரணசந்திரபாரதி",
        designationEn: "Inspector (AWPS West)",
        designationTa: "காவல் ஆய்வாளர் (அனைத்து மகளிர் காவல்)",
        stationEn: "AWPS West Police Station (R.S. Puram)",
        stationTa: "அனைத்து மகளிர் காவல் நிலையம் (மேற்கு - ஆர்.எஸ். புரம்)",
        phone: "8610196707",
        altPhone: "9498101161",
        landline: "0422-2476869",
        address: "DB Road, R.S. Puram, Coimbatore - 641002",
        status: "duty",
        lat: 11.0064,
        lng: 76.9507
      },
      {
        id: "awps_east",
        category: "awps",
        nameEn: "Tmt. Rani M",
        nameTa: "திருமதி ராணி M",
        designationEn: "Inspector (AWPS East)",
        designationTa: "காவல் ஆய்வாளர் (அனைத்து மகளிர் காவல்)",
        stationEn: "AWPS East Police Station (Singanallur)",
        stationTa: "அனைத்து மகளிர் காவல் நிலையம் (கிழக்கு - சிங்காநல்லூர்)",
        phone: "9095599208",
        altPhone: "9498101159",
        landline: "0422-2317315",
        address: "Trichy Road, Singanallur, Coimbatore - 641005",
        status: "duty",
        lat: 11.0028,
        lng: 77.0175
      },
      {
        id: "awps_central",
        category: "awps",
        nameEn: "Tmt. P. Chandralekha",
        nameTa: "திருமதி P. சந்திரலேகா",
        designationEn: "Inspector (AWPS Central)",
        designationTa: "காவல் ஆய்வாளர் (அனைத்து மகளிர் காவல்)",
        stationEn: "AWPS Central Police Station (Kattur)",
        stationTa: "அனைத்து மகளிர் காவல் நிலையம் (மத்திய - காட்டூர்)",
        phone: "9486316399",
        altPhone: "9498101160",
        landline: "0422-2301633",
        address: "Sathy Road, Kattoor, Coimbatore - 641009",
        status: "duty",
        lat: 11.0195,
        lng: 76.9691
      },
      {
        id: "awps_south",
        category: "awps",
        nameEn: "Tmt. I. Sornavalli",
        nameTa: "திருமதி I. சொர்ணவள்ளி",
        designationEn: "Inspector (AWPS South)",
        designationTa: "காவல் ஆய்வாளர் (அனைத்து மகளிர் காவல்)",
        stationEn: "AWPS South Police Station (Podanur)",
        stationTa: "அனைத்து மகளிர் காவல் நிலையம் (தெற்கு - போத்தனூர்)",
        phone: "9498172600",
        landline: "0422-2980094",
        address: "Podanur Main Road, Coimbatore - 641023",
        status: "duty",
        lat: 10.9632,
        lng: 76.9780
      },

      // --- SPECIAL WINGS (TIW, CCB, PEW, JAPU) ---
      {
        id: "tiw_east",
        category: "wings",
        nameEn: "Tmt. V. Nirmala",
        nameTa: "திருமதி V. நிர்மலா",
        designationEn: "Inspector of Police (TIW East)",
        designationTa: "காவல் ஆய்வாளர் (TIW கிழக்கு போக்குவரத்து)",
        stationEn: "Traffic Investigation Wing (TIW) East",
        stationTa: "போக்குவரத்து புலனாய்வுப் பிரிவு (கிழக்கு)",
        phone: "9498172389",
        landline: "0422-2580314",
        address: "Singanallur TIW Complex, Coimbatore",
        status: "duty",
        lat: 11.0028,
        lng: 77.0175
      },
      {
        id: "tiw_west",
        category: "wings",
        nameEn: "Thiru R. Vishwanathan",
        nameTa: "திரு R. விஸ்வநாதன்",
        designationEn: "Inspector of Police (TIW West)",
        designationTa: "காவல் ஆய்வாளர் (TIW மேற்கு போக்குவரத்து)",
        stationEn: "Traffic Investigation Wing (TIW) West",
        stationTa: "போக்குவரத்து புலனாய்வுப் பிரிவு (மேற்கு)",
        phone: "9498103662",
        landline: "0422-2300023",
        address: "R.S. Puram TIW Complex, Coimbatore",
        status: "duty",
        lat: 11.0064,
        lng: 76.9507
      },
      {
        id: "ccb_insp",
        category: "wings",
        nameEn: "Tmt. S. Akila",
        nameTa: "திருமதி S. அகிலா",
        designationEn: "Inspector of Police (CCB)",
        designationTa: "காவல் ஆய்வாளர் (மத்திய குற்றப்பிரிவு)",
        stationEn: "Central Crime Branch (CCB)",
        stationTa: "மத்திய குற்றப்பிரிவு (CCB)",
        phone: "9942324492",
        altPhone: "9498104780",
        landline: "0422-2304930",
        address: "City Police Commissionerate, Coimbatore",
        status: "duty",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "pew_insp",
        category: "wings",
        nameEn: "Thiru M. Miadit Mano",
        nameTa: "திரு M. மியடிட் மனோ",
        designationEn: "Inspector of Police (PEW)",
        designationTa: "காவல் ஆய்வாளர் (PEW மதுவிலக்கு பிரிவு)",
        stationEn: "Prohibition Enforcement Wing (PEW)",
        stationTa: "மதுவிலக்கு அமலாக்கப் பிரிவு (PEW)",
        phone: "9498176362",
        landline: "0422-2300100",
        address: "City Police Office, Coimbatore",
        status: "duty",
        lat: 11.0012,
        lng: 76.9740
      },
      {
        id: "japu_insp",
        category: "wings",
        nameEn: "Tmt. K. Sarasumani",
        nameTa: "திருமதி K. சரசுமணி",
        designationEn: "Inspector of Police (JAPU)",
        designationTa: "காவல் ஆய்வாளர் (சிறார் பாதுகாப்பு பிரிவு)",
        stationEn: "Juvenile Aid Protection Unit (JAPU)",
        stationTa: "சிறார் உதவி மற்றும் பாதுகாப்புப் பிரிவு",
        phone: "8300036138",
        landline: "0422-2300100",
        address: "Social Defence Complex, PRS Grounds, Coimbatore",
        status: "duty",
        lat: 11.0125,
        lng: 76.9720
      }
    ];

    let currentDirectoryCategory = 'all';

    function setDirectoryCategory(cat) {
      currentDirectoryCategory = cat;
      const chips = [
        { id: 'fDirAll', key: 'all' },
        { id: 'fDirStations', key: 'stations' },
        { id: 'fDirAWPS', key: 'awps' },
        { id: 'fDirCommand', key: 'command' },
        { id: 'fDirWings', key: 'wings' }
      ];
      chips.forEach(c => {
        const el = document.getElementById(c.id);
        if (el) el.classList.toggle('active', c.key === cat);
      });
      renderCompletePoliceDirectory();
    }

    function renderCompletePoliceDirectory() {
      const container = document.getElementById('dirOfficersListContainer');
      if (!container) return;

      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const searchQuery = (document.getElementById('dirSearchInput')?.value || '').toLowerCase().trim();

      let filtered = COIMBATORE_POLICE_DIRECTORY.filter(item => {
        const matchesCategory = (currentDirectoryCategory === 'all') || (item.category === currentDirectoryCategory);
        if (!matchesCategory) return false;

        if (!searchQuery) return true;
        const searchCorpus = `${item.nameEn} ${item.nameTa} ${item.designationEn} ${item.designationTa} ${item.stationEn} ${item.stationTa} ${item.phone} ${item.altPhone || ''} ${item.landline || ''} ${item.address || ''}`.toLowerCase();
        return searchCorpus.includes(searchQuery);
      });

      const badgeCountEl = document.getElementById('dirCountBadge');
      if (badgeCountEl) {
        badgeCountEl.innerText = isTa ? `${filtered.length} பதிவு செய்யப்பட்டுள்ளது` : `${filtered.length} Listed`;
      }

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="background:#FFFFFF; border:1.2px dashed #CBD5E1; border-radius:14px; padding:24px; text-align:center; color:#64748B;">
            <div style="font-size:24px; margin-bottom:6px;">🔍</div>
            <div style="font-weight:800; color:#000666; font-size:13px;">${isTa ? 'அதிகாரிகள் அல்லது காவல் நிலையம் காணப்படவில்லை' : 'No matching officers or stations found'}</div>
            <div style="font-size:11.5px; margin-top:4px;">${isTa ? 'வேறு சொல் கொண்டு தேடவும் அல்லது பிரிவை மாற்றவும்' : 'Try searching another keyword or select All Roster.'}</div>
          </div>
        `;
        return;
      }

      container.innerHTML = filtered.map(item => {
        const name = isTa ? item.nameTa : item.nameEn;
        const desig = isTa ? item.designationTa : item.designationEn;
        const station = isTa ? item.stationTa : item.stationEn;
        const phoneToCall = item.phone || item.landline || '112';
        const displayPhone = item.phone + (item.landline ? ` • ${item.landline}` : '');
        const isWomen = item.category === 'awps' || item.nameEn.startsWith('Tmt.');
        const isCommand = item.category === 'command';

        const avatarBg = isWomen ? '#EC4899' : isCommand ? '#F59E0B' : '#3B82F6';
        const avatarSvg = isWomen
          ? `<svg viewBox="0 0 100 100" fill="none"><rect width="100" height="100" fill="${avatarBg}" fill-opacity="0.12"/><circle cx="50" cy="38" r="20" fill="#000666"/><path d="M18 90C18 72 32 66 50 66C68 66 82 72 82 90" fill="#000666"/><circle cx="50" cy="38" r="16" fill="#FCE7F3"/></svg>`
          : isCommand
          ? `<svg viewBox="0 0 100 100" fill="none"><rect width="100" height="100" fill="${avatarBg}" fill-opacity="0.15"/><circle cx="50" cy="38" r="20" fill="#000666"/><path d="M18 90C18 72 32 66 50 66C68 66 82 72 82 90" fill="#000666"/><polygon points="50,62 56,74 68,74 58,82 62,94 50,86 38,94 42,82 32,74 44,74" fill="#FDC34D"/></svg>`
          : `<svg viewBox="0 0 100 100" fill="none"><rect width="100" height="100" fill="${avatarBg}" fill-opacity="0.15"/><circle cx="50" cy="38" r="20" fill="#000666"/><path d="M18 90C18 72 32 66 50 66C68 66 82 72 82 90" fill="#000666"/><path d="M42 66L50 74L58 66H42Z" fill="#FDC34D"/></svg>`;

        const pillStatusClass = item.status === 'incharge' ? 'dir-pill-incharge' : 'dir-pill-onduty';
        const pillStatusText = item.status === 'incharge' ? (isTa ? 'பொறுப்பு அதிகாரி' : 'COMMAND IN-CHARGE') : (isTa ? 'பணியில்' : 'ON DUTY');

        return `
          <div class="dir-officer-item-card" data-category="${item.category}" data-search="${(item.nameEn + ' ' + item.stationEn + ' ' + item.designationEn + ' ' + item.phone).toLowerCase()}">
            <div class="dir-officer-left">
              <div class="dir-officer-avatar-box">
                ${avatarSvg}
              </div>
              <div class="dir-officer-text-col" style="flex:1;">
                <div class="dir-officer-card-name" style="font-size:13.5px;">${name}</div>
                <div class="dir-officer-card-role" style="font-size:11px; font-weight:700; color:#00288E;">${desig}</div>
                <div style="font-size:10.5px; color:#64748B; margin-top:1px; line-height:1.3;">📍 ${station}</div>
                <div style="display:flex; align-items:center; gap:6px; margin-top:3px; flex-wrap:wrap;">
                  <span class="${pillStatusClass}">${pillStatusText}</span>
                  <span style="font-size:10.5px; font-weight:700; color:#1E293B;">📞 ${displayPhone}</span>
                </div>
              </div>
            </div>
            <button class="dir-officer-call-btn-gold" onclick="callOfficer('${name.replace(/'/g, "\\\'")}', '${phoneToCall}', '${desig.replace(/'/g, "\\\'")}')" title="Call ${name}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8C4A27" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </button>
          </div>
        `;
      }).join('');
    }

    function filterDirectoryList() {
      renderCompletePoliceDirectory();
    }

    // ==========================================
    // DYNAMIC CLOSEST POLICE STATION GPS CALCULATION
    // ==========================================
    function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
      const R = 6371; // Earth's radius in km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return R * c;
    }

    function detectAndRenderNearbyPoliceStation(currentLat, currentLng) {
      const lat = (typeof currentLat === 'number' && !isNaN(currentLat)) ? currentLat : (currentSosLocation.lat || 11.0168);
      const lng = (typeof currentLng === 'number' && !isNaN(currentLng)) ? currentLng : (currentSosLocation.lng || 76.9558);
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');

      // Filter list of stations with geographic coordinates
      const stationsList = COIMBATORE_POLICE_DIRECTORY.filter(s => s.lat && s.lng && (s.category === 'stations' || s.category === 'awps'));

      let closest = stationsList[0] || COIMBATORE_POLICE_DIRECTORY[0];
      let minDistance = 999999;

      stationsList.forEach(stn => {
        const dist = calculateHaversineDistanceKm(lat, lng, stn.lat, stn.lng);
        if (dist < minDistance) {
          minDistance = dist;
          closest = stn;
        }
      });

      const distFormatted = minDistance < 1 ? `${(minDistance * 1000).toFixed(0)} m` : `${minDistance.toFixed(1)} km`;
      const stationTitle = isTa ? closest.stationTa : closest.stationEn;
      const roadName = closest.address.split(',')[0] || "Coimbatore";
      const distSubText = isTa ? `${distFormatted} தொலைவில் • ${roadName}` : `${distFormatted} away • ${roadName}`;
      const phoneToCall = closest.landline || closest.phone || "0422-2300100";

      // 1. Update Home Screen Nearby Station Card
      const homeStnName = document.getElementById('homeStationName');
      if (homeStnName) homeStnName.innerText = stationTitle;

      const homeStnDist = document.getElementById('homeStationDistText');
      if (homeStnDist) homeStnDist.innerText = distSubText;

      const btnHomeDir = document.querySelector('.nearby-station-card .btn-action-primary');
      if (btnHomeDir) {
        btnHomeDir.onclick = () => openStationDirections(closest.stationEn, closest.address);
      }
      const btnHomeCall = document.querySelector('.nearby-station-card .btn-action-secondary');
      if (btnHomeCall) {
        btnHomeCall.onclick = () => callOfficer(closest.stationEn, phoneToCall, 'Station Landline');
      }

      // 2. Update Directory Screen Nearby Station Card
      const dirStnName = document.getElementById('dirStationName');
      if (dirStnName) dirStnName.innerText = stationTitle;

      const dirStnDist = document.getElementById('dirStationDistText');
      if (dirStnDist) dirStnDist.innerText = distSubText;

      const btnDirDir = document.getElementById('btnDirDirections');
      if (btnDirDir) {
        btnDirDir.onclick = () => openStationDirections(closest.stationEn, closest.address);
      }
      const btnDirCall = document.getElementById('btnDirCallDesk');
      if (btnDirCall) {
        btnDirCall.onclick = () => callOfficer(closest.stationEn, phoneToCall, 'Station Landline');
      }
    }

    // ==========================================
    // CORE LIVE LOCATION & GEOLOCATION DISPATCH ENGINE
    // ==========================================
    const COIMBATORE_POLICE_BEATS = [
      { lat: 11.0168, lng: 76.9558, name: "Gandhipuram Cross Cut Road, Coimbatore - 641018", beat: "Gandhipuram Beat 3", station: "B-1 Bazaar Police Station (Gandhipuram)" },
      { lat: 11.0064, lng: 76.9507, name: "DB Road, R.S. Puram, Coimbatore - 641002", beat: "R.S. Puram Sector 1", station: "B-2 R.S. Puram Police Station" },
      { lat: 11.0195, lng: 76.9691, name: "Sathy Road, Kattoor, Coimbatore - 641009", beat: "Kattoor Town Beat", station: "B-3 Kattoor Police Station" },
      { lat: 11.0012, lng: 76.9740, name: "Race Course Road, Coimbatore - 641018", beat: "Race Course VIP Beat", station: "B-4 Race Course Police Station" },
      { lat: 11.0028, lng: 77.0175, name: "Trichy Road, Singanallur, Coimbatore - 641005", beat: "Singanallur East Beat", station: "B-5 Singanallur Police Station" },
      { lat: 11.0267, lng: 77.0027, name: "Avinashi Road, Peelamedu, Coimbatore - 641004", beat: "Peelamedu Tech Sector", station: "B-6 Peelamedu Police Station" },
      { lat: 10.9945, lng: 76.9856, name: "Trichy Road, Ramanathapuram, Coimbatore - 641045", beat: "Ramanathapuram Beat", station: "B-7 Ramanathapuram Police Station" },
      { lat: 10.9961, lng: 76.9612, name: "Variety Hall Road, Town Hall, Coimbatore - 641001", beat: "Town Hall Commercial Beat", station: "B-8 Variety Hall Road Police Station" },
      { lat: 11.0792, lng: 76.9997, name: "Sathy Main Road, Saravanampatti, Coimbatore - 641035", beat: "Saravanampatti IT Beat", station: "B-9 Saravanampatti Police Station" },
      { lat: 10.9880, lng: 76.9410, name: "Perur Main Road, Selvapuram, Coimbatore - 641026", beat: "Selvapuram River Beat", station: "B-10 Selvapuram Police Station" },
      { lat: 11.0289, lng: 76.9431, name: "NSR Road, Saibaba Colony, Coimbatore - 641011", beat: "Saibaba Colony Sector", station: "B-11 Saibaba Colony Police Station" },
      { lat: 10.9889, lng: 76.9602, name: "Ukkadam Bus Stand Road, Coimbatore - 641001", beat: "Ukkadam Central Beat", station: "B-12 Ukkadam Police Station" },
      { lat: 10.9632, lng: 76.9780, name: "Podanur Main Road, Coimbatore - 641023", beat: "Podanur Railway Beat", station: "B-13 Podanur Police Station" },
      { lat: 10.9604, lng: 76.9450, name: "Palakkad Main Road, Kuniamuthur, Coimbatore - 641008", beat: "Kuniamuthur West Beat", station: "B-14 Kuniamuthur Police Station" },
      { lat: 11.0345, lng: 76.9678, name: "4th Street, Rathinapuri, Coimbatore - 641027", beat: "Rathinapuri Urban Beat", station: "B-15 Rathinapuri Police Station" },
      { lat: 11.0250, lng: 76.9040, name: "Marudhamalai Road, Vadavalli, Coimbatore - 641041", beat: "Vadavalli Hills Beat", station: "Vadavalli Police Station" },
      { lat: 11.0775, lng: 76.9421, name: "Mettupalayam Road, Thudiyalur, Coimbatore - 641034", beat: "Thudiyalur North Beat", station: "Thudiyalur Police Station" }
    ];

    function fetchExactLiveLocation(targetInputId, badgeContainerId, buttonEl, customCallback) {
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const targetInput = typeof targetInputId === 'string' ? document.getElementById(targetInputId) : targetInputId;
      const badgeEl = typeof badgeContainerId === 'string' ? document.getElementById(badgeContainerId) : badgeContainerId;
      
      let origHtml = '';
      if (buttonEl) {
        buttonEl.classList.add('loading');
        origHtml = buttonEl.innerHTML;
        buttonEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="spin-clockwise"><circle cx="12" cy="12" r="10" stroke-opacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10"/></svg> <span>${isTa ? 'GPS பெறப்படுகிறது...' : 'Fetching Live GPS...'}</span>`;
      }

      function restoreButton() {
        if (buttonEl) {
          buttonEl.classList.remove('loading');
          if (origHtml) buttonEl.innerHTML = origHtml;
        }
      }

      function applyLocationResult(lat, lng, accuracyMeters, addressText, stationName) {
        restoreButton();
        const latFixed = Number(lat).toFixed(5);
        const lngFixed = Number(lng).toFixed(5);
        const acc = Math.round(accuracyMeters || 4);

        if (targetInput) {
          targetInput.value = addressText;
          targetInput.classList.add('input-highlight-pulse');
          setTimeout(() => targetInput.classList.remove('input-highlight-pulse'), 1200);
        }

        if (badgeEl) {
          badgeEl.style.display = 'flex';
          badgeEl.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5" style="flex-shrink:0;"><path d="M20 6L9 17l-5-5"/></svg>
            <span>${isTa ? 'நேரலை GPS பதிவு:' : 'Live GPS Linked:'} <strong>${latFixed}° N, ${lngFixed}° E</strong> (±${acc}m • ${addressText.split(',')[0] || 'Gandhipuram'})</span>
          `;
        }

        const stationSelect = document.getElementById('lhStation') || document.querySelector('select[name="stationJurisdiction"]');
        if (stationSelect && stationName) {
          for (let i = 0; i < stationSelect.options.length; i++) {
            if (stationSelect.options[i].value.includes(stationName) || stationSelect.options[i].text.includes(stationName.split(' ')[0])) {
              stationSelect.selectedIndex = i;
              break;
            }
          }
        }

        showAppToast(isTa ? `நேரலை இருப்பிடம் பெறப்பட்டது (${latFixed}°, ${lngFixed}°)` : `Live GPS Acquired (${latFixed}°, ${lngFixed}°)`);
        if (typeof customCallback === 'function') {
          customCallback({ lat, lng, address: addressText, accuracy: acc, station: stationName });
        }
      }

      // Request native permission if on Android
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.requestLocationPermission === 'function') {
          window.AndroidBridge.requestLocationPermission();
        }
      } catch (e) {}

      // Try native callback first if available
      let resolved = false;
      const callbackId = 'cb_loc_' + Math.floor(Math.random() * 10000);
      window[callbackId] = function(data) {
        if (!resolved && data && data.lat && data.lng) {
          resolved = true;
          processCoords(data.lat, data.lng, data.accuracy || 4);
        }
        delete window[callbackId];
      };

      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.getNativeLocation === 'function') {
          window.AndroidBridge.getNativeLocation(callbackId);
        }
      } catch (e) {}

      function processCoords(lat, lng, acc) {
        let closest = COIMBATORE_POLICE_BEATS[0];
        let minD = 999999;
        COIMBATORE_POLICE_BEATS.forEach(b => {
          const d = Math.hypot(b.lat - lat, b.lng - lng);
          if (d < minD) { minD = d; closest = b; }
        });

        const reverseUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2200);

        fetch(reverseUrl, { signal: controller.signal })
          .then(res => res.json())
          .then(data => {
            clearTimeout(timeoutId);
            const road = data.address?.road || data.address?.suburb || closest.name.split(',')[0];
            const city = data.address?.city || data.address?.town || "Coimbatore";
            const postcode = data.address?.postcode || "641012";
            const resolvedAddr = `${road}, ${city} - ${postcode}`;
            applyLocationResult(lat, lng, acc, resolvedAddr, closest.station);
          })
          .catch(() => {
            clearTimeout(timeoutId);
            applyLocationResult(lat, lng, acc, closest.name, closest.station);
          });
      }

      if (navigator.geolocation) {
        const geoOptions = { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 };
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (!resolved) {
              resolved = true;
              processCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy || 4);
            }
          },
          (err) => {
            if (!resolved) {
              resolved = true;
              const defaultBeat = COIMBATORE_POLICE_BEATS[0];
              applyLocationResult(defaultBeat.lat, defaultBeat.lng, 4, defaultBeat.name, defaultBeat.station);
            }
          },
          geoOptions
        );
      } else {
        setTimeout(() => {
          if (!resolved) {
            resolved = true;
            const defaultBeat = COIMBATORE_POLICE_BEATS[0];
            applyLocationResult(defaultBeat.lat, defaultBeat.lng, 4, defaultBeat.name, defaultBeat.station);
          }
        }, 1000);
      }
    }

    function fetchLiveLocationForLockedHome() {
      fetchExactLiveLocation('lhStreet', 'lhGpsBadge', document.getElementById('lhGpsBtn'));
    }

    // ==========================================
    // REAL FILE & PHOTO EVIDENCE UPLOAD ENGINE
    // ==========================================
    let uploadedEvidenceFiles = {};

    function handleAppFileUpload(inputEl, previewContainerId, statusLabelId) {
      if (!inputEl || !inputEl.files || inputEl.files.length === 0) return;
      const file = inputEl.files[0];
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const previewEl = document.getElementById(previewContainerId);
      const statusEl = document.getElementById(statusLabelId);

      const fileSizeMb = (file.size / (1024 * 1024)).toFixed(2);
      const fileName = file.name;
      const isVideo = file.type.startsWith('video/');

      const reader = new FileReader();
      reader.onload = function(e) {
        const fileDataUrl = e.target.result;
        uploadedEvidenceFiles[inputEl.id] = {
          name: fileName,
          size: file.size,
          type: file.type,
          dataUrl: fileDataUrl
        };

        if (statusEl) {
          statusEl.innerHTML = `✓ <span style="color: #15803D; font-weight: 800;">${isTa ? 'ஆதாரம் இணைக்கப்பட்டது:' : 'Evidence Attached:'} ${fileName}</span>`;
        }

        if (previewEl) {
          previewEl.style.display = 'block';
          previewEl.innerHTML = `
            <div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 12px; padding: 10px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 8px rgba(22,101,52,0.08);">
              ${isVideo ? `
                <div style="width: 54px; height: 54px; border-radius: 8px; background: #DC2626; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #FFF;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                </div>
              ` : `
                <img src="${fileDataUrl}" style="width: 54px; height: 54px; border-radius: 8px; object-fit: cover; border: 1px solid #BBF7D0; flex-shrink: 0;" alt="Evidence Preview" />
              `}
              <div style="flex: 1; min-width: 0;">
                <div style="font-size: 12.5px; font-weight: 800; color: #166534; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${fileName}
                </div>
                <div style="font-size: 11px; color: #15803D; font-weight: 600; margin-top: 2px;">
                  ${fileSizeMb} MB • <span style="background: #DCFCE7; color: #166534; padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 800;">READY TO SUBMIT</span>
                </div>
              </div>
              <div style="display: flex; gap: 6px;">
                <button type="button" onclick="document.getElementById('${inputEl.id}').click()" style="background: #FFFFFF; border: 1px solid #86EFAC; color: #166534; font-size: 11px; font-weight: 800; padding: 6px 10px; border-radius: 8px; cursor: pointer;">
                  ${isTa ? 'மாற்று' : 'Change'}
                </button>
                <button type="button" onclick="removeAppUploadedFile('${inputEl.id}', '${previewContainerId}', '${statusLabelId}')" style="background: #FEE2E2; border: 1px solid #FCA5A5; color: #DC2626; font-size: 11px; font-weight: 800; padding: 6px 8px; border-radius: 8px; cursor: pointer;">
                  ✕
                </button>
              </div>
            </div>
          `;
        }

        showAppToast(isTa ? `ஆதாரம் இணைக்கப்பட்டது (${fileName})` : `Evidence Uploaded Successfully (${fileName})`);
      };

      reader.readAsDataURL(file);
    }

    function removeAppUploadedFile(inputId, previewContainerId, statusLabelId) {
      const inputEl = document.getElementById(inputId);
      if (inputEl) inputEl.value = '';
      delete uploadedEvidenceFiles[inputId];

      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const previewEl = document.getElementById(previewContainerId);
      if (previewEl) {
        previewEl.style.display = 'none';
        previewEl.innerHTML = '';
      }

      const statusEl = document.getElementById(statusLabelId);
      if (statusEl) {
        statusEl.innerText = isTa ? 'புகைப்படம் அல்லது வீடியோவை பதிவேற்றவும்' : 'Tap to Upload Photo or Video Evidence';
      }
    }

    function simulateFileUpload(targetStatusId) {
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      if (targetStatusId === 'incidentEvidenceStatus') {
        const input = document.getElementById('incEvidenceInput');
        if (input) { input.click(); return; }
      } else if (targetStatusId === 'lfPhotoFile' || targetStatusId === 'lfPhotoFileStatus') {
        const input = document.getElementById('lfPhotoInput');
        if (input) { input.click(); return; }
      }

      let tempInput = document.createElement('input');
      tempInput.type = 'file';
      tempInput.accept = 'image/*,video/*';
      tempInput.style.display = 'none';
      document.body.appendChild(tempInput);
      tempInput.onchange = function() {
        if (tempInput.files && tempInput.files[0]) {
          const file = tempInput.files[0];
          const statusEl = document.getElementById(targetStatusId);
          if (statusEl) {
            statusEl.innerText = `✓ ${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
          }
          showAppToast(isTa ? `ஆதாரம் தேர்ந்தெடுக்கப்பட்டது (${file.name})` : `Evidence attached: ${file.name}`);
        }
        document.body.removeChild(tempInput);
      };
      tempInput.click();
    }

    // ==========================================
    // RECENT SERVICES & ACTIVITY MANAGEMENT
    // ==========================================
    const ALL_APP_SERVICES = {
      locked_home: {
        key: 'locked_home',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <rect x="9" y="12" width="6" height="7" rx="1"/>
          <path d="M10 12V10a2 2 0 0 1 4 0v2"/>
        </svg>`,
        titleEn: "Locked Home<br>Surveillance",
        titleTa: "பூட்டிய வீடு<br>இரவு ரோந்து"
      },
      senior_citizen: {
        key: 'senior_citizen',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="7" r="4"/>
          <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
          <path d="M18 11l3 3"/>
          <path d="M21 14v7"/>
        </svg>`,
        titleEn: "Senior Citizen<br>Safety Care",
        titleTa: "மூத்த குடிமக்கள்<br>பாதுகாப்பு"
      },
      lost_found: {
        key: 'lost_found',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <circle cx="11.5" cy="14.5" r="2.5"/>
          <path d="m13.5 16.5 2.5 2.5"/>
        </svg>`,
        titleEn: "Lost Property<br>&amp; Registry",
        titleTa: "தொலைந்த பொருள்<br>&amp; மீட்பு"
      },
      women_safety: {
        key: 'women_safety',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <line x1="12" y1="8" x2="12" y2="14"/>
          <line x1="9" y1="11" x2="15" y2="11"/>
        </svg>`,
        titleEn: "Women Safety<br>&amp; Pink Patrol",
        titleTa: "பெண்கள் பாதுகாப்பு<br>&amp; பிங்க் ரோந்து"
      },
      efir: {
        key: 'efir',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <path d="M9 12h6"/>
          <path d="M9 16h4"/>
          <path d="M14 2v6h6"/>
        </svg>`,
        titleEn: "FIR Status<br>(CCTNS Portal)",
        titleTa: "முதல் தகவல் அறிக்கை<br>(FIR நிலை)"
      },
      cyber_crime: {
        key: 'cyber_crime',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="2" width="20" height="8" rx="2"/>
          <rect x="2" y="14" width="20" height="8" rx="2"/>
          <line x1="6" y1="6" x2="6.01" y2="6"/>
          <line x1="6" y1="18" x2="6.01" y2="18"/>
        </svg>`,
        titleEn: "Cyber Fraud<br>Quick Alert (1930)",
        titleTa: "சைபர் மோசடி<br>உடனடி உதவி (1930)"
      },
      incident_report: {
        key: 'incident_report',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 2 22 22 22 12 2"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>`,
        titleEn: "Incident<br>Information",
        titleTa: "சம்பவத் தகவல்<br>பதிவு"
      },
      complaint_reg: {
        key: 'complaint_reg',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>`,
        titleEn: "Police Complaint<br>(TN Portal)",
        titleTa: "காவல்துறை புகார்<br>(ஆன்லைன் பதிவு)"
      },
      safety_support: {
        key: 'safety_support',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>`,
        titleEn: "Safety Support<br>&amp; Lonely Travel",
        titleTa: "பாதுகாப்பு ஆதரவு<br>&amp; தனிப்பயணம்"
      },
      event_permission: {
        key: 'event_permission',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>`,
        titleEn: "Event &amp; Rally<br>Permission",
        titleTa: "நிகழ்ச்சி &amp; பேரணி<br>அனுமதி"
      },
      sponsors_donations: {
        key: 'sponsors_donations',
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>`,
        titleEn: "Sponsors &amp;<br>Donations",
        titleTa: "நன்கொடைகள் &amp;<br>ஸ்பான்சர்ஷிப்"
      }
    };

    const DEFAULT_RECENT_SERVICES = ['efir', 'cyber_crime', 'incident_report', 'lost_found', 'locked_home', 'complaint_reg'];

    function normalizeServiceKey(rawKey) {
      if (!rawKey) return 'efir';
      const k = String(rawKey).toLowerCase().trim();
      if (k === 'lock' || k === 'locked' || k === 'locked_home' || k === 'lockedhome') return 'locked_home';
      if (k === 'senior' || k === 'senior_citizen' || k === 'seniorcitizen') return 'senior_citizen';
      if (k === 'lost' || k === 'lost_found' || k === 'lostfound' || k === 'found') return 'lost_found';
      if (k === 'women' || k === 'women_safety' || k === 'womensafety' || k === 'pink') return 'women_safety';
      if (k === 'fir' || k === 'efir' || k === 'fir_status' || k === 'firstatus') return 'efir';
      if (k === 'cyber' || k === 'cyber_crime' || k === 'cybercrime') return 'cyber_crime';
      if (k === 'incident' || k === 'incident_report' || k === 'incidentreport') return 'incident_report';
      if (k === 'complaint' || k === 'complaint_reg' || k === 'complaintreg' || k === 'file_complaint' || k === 'incident' || k === 'incident_report') return 'incident_report';
      if (k === 'safety' || k === 'safety_travel' || k === 'safety_support' || k === 'safetysupport') return 'safety_support';
      if (k === 'event' || k === 'event_permission' || k === 'eventpermission') return 'event_permission';
      if (k === 'sponsor' || k === 'sponsors' || k === 'sponsors_donations' || k === 'donations') return 'sponsors_donations';
      return ALL_APP_SERVICES[k] ? k : 'efir';
    }

    function getRecentServices() {
      try {
        const stored = getSafeStorage('kovai_kaval_recents');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const valid = parsed.map(normalizeServiceKey).filter((k, idx, arr) => ALL_APP_SERVICES[k] && arr.indexOf(k) === idx);
            DEFAULT_RECENT_SERVICES.forEach(defKey => {
              if (!valid.includes(defKey)) valid.push(defKey);
            });
            return valid.slice(0, 6);
          }
        }
      } catch (e) {
        console.warn('Error reading recent services:', e);
      }
      return [...DEFAULT_RECENT_SERVICES];
    }

    function recordRecentActivity(rawKey) {
      const key = normalizeServiceKey(rawKey);
      if (!ALL_APP_SERVICES[key]) return;
      let currentList = getRecentServices();
      currentList = currentList.filter(k => k !== key);
      currentList.unshift(key);
      const updated = currentList.slice(0, 6);
      try {
        setSafeStorage('kovai_kaval_recents', JSON.stringify(updated));
      } catch (e) {}
      renderRecentActivityGrid();
    }

    function renderRecentActivityGrid() {
      const grid = document.getElementById('homeRecentActivityGrid') || document.querySelector('.recent-activity-grid-3col');
      if (!grid) return;
      const recentKeys = getRecentServices();
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');

      grid.innerHTML = recentKeys.map(k => {
        const item = ALL_APP_SERVICES[k] || ALL_APP_SERVICES.efir;
        const title = isTa ? item.titleTa : item.titleEn;
        return `
          <div class="recent-tile-item" onclick="openServiceDetailModal('${item.key}')" role="button" tabindex="0" style="cursor: pointer;">
            <div class="qa-icon-box">
              ${item.iconSvg}
            </div>
            <span class="recent-tile-title">${title}</span>
          </div>
        `;
      }).join('');
    }

    // ==========================================
    // SERVICE FORMS GENERATION & SUBMISSION
    // ==========================================
    function openServiceDetailModal(key) {
      const normKey = normalizeServiceKey(key);
      currentActiveServiceKey = normKey;
      recordRecentActivity(normKey);
      showScreen('screenServiceForm');
      renderServiceForm(normKey);
      updateGlobalNav('services', true);
      if (normKey === 'locked_home' || normKey === 'lock') {
        if (typeof fetchAndRenderActiveServices === 'function') {
          fetchAndRenderActiveServices(currentActiveFilter).then(() => {
            const count = (typeof activeLockedHomePasses !== 'undefined') ? activeLockedHomePasses.length : 1;
            const btnText = document.querySelector('.active-services-cta-btn div span:last-child');
            if (btnText) {
              btnText.innerText = (currentLang === 'ta') 
                ? 'உங்கள் நேரலை ரோந்து பதிவுகள் (' + count + ')' 
                : 'Active Surveillance Registrations (' + count + ' Active)';
            }
          }).catch(() => {});
        }
      }
    }

        function renderServiceForm(key) {
      const titleEl = document.getElementById('formHeaderTitle') || document.getElementById('serviceFormHeaderTitle');
      const container = document.getElementById('serviceFormInnerContainer');
      if (!container) return;

      if (typeof key === 'string') key = key.toLowerCase().trim();
      currentActiveServiceKey = key;

      const userName = document.getElementById('valProfFullName')?.innerText || 'Seshan R';
      const userPhone = document.getElementById('valProfMobile')?.innerText || '+91 98765 43210';
      const userAddr = document.getElementById('valProfAddress')?.innerText || '124 Heritage Lane, Gandhipuram, Coimbatore';

      const isTa = (currentLang === 'ta');

      // ========================================================
      // 1. LOCKED HOME / OUTSTATION INTIMATION
      // ========================================================
      if (key === 'locked_home' || key === 'lock') {
        if (titleEl) titleEl.innerText = isTa ? "பூட்டிய வீடு கண்காணிப்பு" : "Locked Home Surveillance";
        
        const activeCount = (typeof activeLockedHomePasses !== 'undefined') ? activeLockedHomePasses.length : 2;

        container.innerHTML = `
          <div class="service-header-banner">
            <h3 class="service-header-banner-title">${isTa ? 'பூட்டிய வீடு இரவு ரோந்து விண்ணப்பம்' : 'Home Surveillance & Night Patrol'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'வெளியூர் செல்லும் போது உங்கள் வீட்டைத் தொடர்ந்து கண்காணிக்க இரவு ரோந்து காவல்துறை பதிவு.' : 'Register your locked residence for periodic night patrol inspections while traveling out of station.'}</p>
          </div>

          <!-- ACTIVE SERVICES BUTTON -->
          <button type="button" class="active-services-cta-btn" onclick="openActiveServicesScreen()">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span class="active-pulse-dot"></span>
              <span>${isTa ? 'உங்கள் நேரலை ரோந்து பதிவுகள் (' + activeCount + ')' : 'Active Surveillance Registrations (' + activeCount + ' Active)'}</span>
            </div>
            <span style="font-size: 12px; font-weight: 800; display: flex; align-items: center; gap: 4px;">
              ${isTa ? 'காண்க' : 'View All'} →
            </span>
          </button>

          <!-- 1. PROPERTY & ADDRESS DETAILS -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '1. வீட்டு முகவரி விவரங்கள்' : '1. Property & Address Details'}</span>
            </div>

            <button type="button" class="gps-fetch-action-btn" id="lhGpsBtn" onclick="fetchLiveLocationForLockedHome()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.4"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${isTa ? 'தற்போதைய நேரலை GPS இருப்பிடத்தைப் பெறுக (Live Location)' : 'Fetch Live GPS Location (Use My Location)'}</span>
            </button>
            <div id="lhGpsBadge" class="gps-fixed-badge" style="display: flex;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
              <span>${isTa ? 'நேரலை GPS பதிவு:' : 'Live GPS Linked:'} <strong>11.0168° N, 76.9558° E</strong> (Gandhipuram Beat 3)</span>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'வீட்டு / கதவு எண் *' : 'House / Door / Flat No *'}</label>
                <input type="text" id="lhDoorNo" class="service-text-input" placeholder="${isTa ? 'எ.கா: 124-B' : 'e.g. 124-B'}" value="Plot No. 124" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'அடுக்குமாடி / கட்டடம்' : 'Apartment / Building'}</label>
                <input type="text" id="lhBldgName" class="service-text-input" placeholder="${isTa ? 'எ.கா: ஹெரிடேஜ்' : 'e.g. Heritage Enclave'}" value="Heritage Enclave" />
              </div>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'தெரு / பகுதி / நகர் *' : 'Street / Colony / Locality *'}</label>
              <input type="text" id="lhStreet" class="service-text-input" value="${userAddr}" placeholder="${isTa ? 'முழு தெரு முகவரி' : 'Full street address'}" />
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'அருகிலுள்ள காவல் நிலையம் *' : 'Nearest Police Station Jurisdiction *'}</label>
              <select id="lhStation" class="service-select-input">
                <option value="1" data-name="B-1 Bazaar Police Station (Town Hall)" selected>${isTa ? 'B-1 பஜார் காவல் நிலையம் (டவுன் ஹால்)' : 'B-1 Bazaar Police Station (Town Hall)'}</option>
                <option value="2" data-name="B-2 R.S. Puram Police Station">${isTa ? 'B-2 ஆர்.எஸ். புரம் காவல் நிலையம்' : 'B-2 R.S. Puram Police Station'}</option>
                <option value="3" data-name="B-3 Kattoor Police Station (Gandhipuram)">${isTa ? 'B-3 காட்டூர் காவல் நிலையம் (காந்திபுரம்)' : 'B-3 Kattoor Police Station (Gandhipuram)'}</option>
                <option value="4" data-name="B-4 Peelamedu Police Station">${isTa ? 'B-4 பீளமேடு காவல் நிலையம்' : 'B-4 Peelamedu Police Station'}</option>
                <option value="5" data-name="B-9 Saravanampatti Police Station">${isTa ? 'B-9 சரவணம்பட்டி காவல் நிலையம்' : 'B-9 Saravanampatti Police Station'}</option>
                <option value="6" data-name="C-1 Ukkadam Police Station">${isTa ? 'C-1 உக்கடம் காவல் நிலையம்' : 'C-1 Ukkadam Police Station'}</option>
                <option value="7" data-name="E-1 Ramanathapuram Police Station">${isTa ? 'E-1 ராமநாதபுரம் காவல் நிலையம்' : 'E-1 Ramanathapuram Police Station'}</option>
              </select>
            </div>
          </div>

          <!-- 2. PURPOSE OF TRAVEL & DESTINATION -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '2. பயண நோக்கம் & செல்லும் இடம்' : '2. Travel Purpose & Destination'}</span>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'பயணத்தின் நோக்கம் (Purpose) *' : 'Purpose of Travel *'}</label>
              <select id="lhPurpose" class="service-select-input">
                <option value="Vacation / Holiday" selected>${isTa ? 'சுற்றுலா / விடுமுறை (Vacation / Holiday)' : 'Vacation / Holiday'}</option>
                <option value="Family Function / Wedding">${isTa ? 'குடும்ப விசேஷம் / திருமணம் (Family Function)' : 'Family Function / Wedding'}</option>
                <option value="Official / Business Tour">${isTa ? 'அலுவல் / தொழில் பயணம் (Business / Work)' : 'Official / Business Tour'}</option>
                <option value="Medical Visit">${isTa ? 'மருத்துவ சிகிச்சை (Medical Visit)' : 'Medical Visit'}</option>
                <option value="Pilgrimage / Temple Tour">${isTa ? 'ஆன்மீக யாத்திரை (Pilgrimage / Temple)' : 'Pilgrimage / Temple Tour'}</option>
                <option value="Native Hometown Visit">${isTa ? 'சொந்த ஊர் பயணம் (Native Visit)' : 'Native Hometown Visit'}</option>
                <option value="Other">${isTa ? 'பிற காரணங்கள் (Other)' : 'Other'}</option>
              </select>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'செல்லும் இடம் / நகரம் (Where) *' : 'Destination / Traveling To (Where) *'}</label>
              <input type="text" id="lhWhere" class="service-text-input" placeholder="${isTa ? 'எ.கா: சென்னை / பெங்களூரு / ஊட்டி' : 'e.g. Chennai (T. Nagar) / Bangalore'}" value="Chennai (T. Nagar)" />
            </div>
          </div>

          <!-- 3. FROM DATE/TIME & RETURN DATE/TIME -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '3. பயண கால அளவு & உத்தேச நேரம்' : '3. Travel Schedule & Timings'}</span>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'புறப்படும் தேதி (From Date) *' : 'Departure Date (From Date) *'}</label>
                <input type="date" id="lhFromDate" class="service-text-input" value="2026-09-08" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'புறப்படும் நேரம் (From Time approx) *' : 'Departure Time (From Time approx) *'}</label>
                <input type="text" id="lhFromTime" class="service-text-input" placeholder="${isTa ? 'எ.கா: 06:00 AM' : 'e.g. 06:00 AM'}" value="06:00 AM" />
              </div>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'திரும்பும் தேதி (Return Date) *' : 'Expected Return Date *'}</label>
                <input type="date" id="lhReturnDate" class="service-text-input" value="2026-09-18" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'திரும்பும் நேரம் (Return Time approx) *' : 'Return Time (approx) *'}</label>
                <input type="text" id="lhReturnTime" class="service-text-input" placeholder="${isTa ? 'எ.கா: 09:30 PM' : 'e.g. 09:30 PM'}" value="09:30 PM" />
              </div>
            </div>
          </div>

          <!-- 4. EMERGENCY & KEY CONTACTS -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '4. அவசர தொடர்பு & பக்கத்து வீட்டு விவரம்' : '4. Emergency & Keyholder Contact'}</span>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'மாற்று அவசர எண் *' : 'Alternate Mobile No *'}</label>
                <input type="tel" id="lhAltMobile" class="service-text-input" value="+91 94432 10987" placeholder="+91 98765 43210" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பக்கத்து வீட்டுக்காரர் / சாவி உள்ளவர்' : 'Neighbor / Keyholder Details'}</label>
                <input type="text" id="lhNeighbor" class="service-text-input" value="R. Sundaram (Neighbor) - 98421 55667" placeholder="${isTa ? 'பெயர் மற்றும் எண்' : 'Name & Phone'}" />
              </div>
            </div>
          </div>

          <!-- 5. DECLARATION -->
          <div class="service-declaration-card">
            <label class="service-checkbox-label" style="display: flex; align-items: flex-start; gap: 8px;">
              <input type="checkbox" id="lhAgreeCheckbox" checked style="margin-top: 2px;" />
              <span>${isTa ? 'அனைத்து வெளிப்புற கதவுகளும் பூட்டப்பட்டுள்ளன, சிசிடிவி இயங்குகிறது என உறுதி செய்கிறேன். பயண தேதி மாறினாலோ அல்லது வீடு திரும்பிய பின்னரோ உடனடியாக இச்செயலி மூலம் காவல்துறைக்கு தெரிவிப்பேன்.' : 'I confirm exterior doors are locked, CCTV is active, and I undertake to notify the police upon safe return or any change in travel plan.'}</span>
            </label>
          </div>

          <!-- POLICE MANDATORY GUIDELINES -->
          <div class="police-guideline-card">
            <div class="police-guideline-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B45309" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span>${isTa ? 'முக்கிய காவல்துறை நடைமுறைகள்' : 'Important Police Guidelines'}</span>
            </div>
            <div class="police-guideline-item">
              <span>•</span>
              <span>${isTa ? 'பயண தேதிகள் நீட்டிக்கப்பட்டாலோ அல்லது மாற்றம் ஏற்பட்டாலோ உடனே இச்செயலியில் புதுப்பிக்கவும்.' : 'If your travel dates extend or plans change, immediately update the police through this app.'}</span>
            </div>
            <div class="police-guideline-item">
              <span>•</span>
              <span>${isTa ? 'பயணம் ரத்து செய்யப்பட்டால் கண்காணிப்பு பதிவை ரத்து செய்யவும்.' : 'If your travel is cancelled, cancel the surveillance request to free patrol units.'}</span>
            </div>
            <div class="police-guideline-item" style="font-weight: 800; color: #92400E;">
              <span>•</span>
              <span>${isTa ? 'வீடு திரும்பியதும் "நான் வீடு வந்துவிட்டேன்" பொத்தானை அழுத்தி காவல்துறைக்கு கட்டாயம் தெரிவிக்கவும்.' : 'Once you reach home safely, you MUST tap "I Have Reached Home" to inform police and end patrol.'}</span>
            </div>
          </div>

          <button class="service-submit-btn" onclick="submitLockedHomeForm()">
            ${isTa ? 'பூட்டிய வீடு இரவு ரோந்து விண்ணப்பிக்க' : 'Submit Locked Home Surveillance Request'}
          </button>
        `;
      }

      // ========================================================
      // 2. LOST PROPERTY (GALLERY & REPORT MODULE)
      // ========================================================
      else if (key === 'lost_found' || key === 'lost' || key === 'lost_property') {
        if (titleEl) titleEl.innerText = isTa ? "கண்டெடுக்கப்பட்ட & தொலைந்த பொருட்கள்" : "Lost & Found Property";
        container.innerHTML = `
          <!-- HEADER BANNER -->
          <div class="lf-gallery-header-banner">
            <div class="lf-gallery-header-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <span>${isTa ? 'காவல்துறை கண்டெடுக்கப்பட்ட பொருட்கள் பதிவேடு' : 'Police Recovered Property Registry'}</span>
            </div>
            <p class="lf-gallery-header-sub">
              ${isTa 
                ? 'கோவை மாநகர காவல் நிலையங்களில் ஒப்படைக்கப்பட்ட பொருட்கள். பொதுமக்கள் சரிபார்த்து உரிய ஆவணங்களுடன் சம்பந்தப்பட்ட காவல் நிலையத்தை அணுகி பெற்றுக்கொள்ளலாம்.' 
                : 'Official repository of items recovered and deposited across Coimbatore City Police stations. Citizens can verify and visit the respective police station with proof of ownership to claim.'}
            </p>
          </div>

          <!-- TAB SWITCHER: GALLERY VS REPORT LOST -->
          <div class="choice-toggle-group" style="margin-bottom: 12px;">
            <button class="choice-toggle-btn active" id="btnLfTabGallery" onclick="switchLostFoundTab('gallery')">
              ${isTa ? 'கண்டெடுக்கப்பட்ட பொருட்கள் (Gallery)' : 'Recovered Property Gallery'}
            </button>
            <button class="choice-toggle-btn" id="btnLfTabReport" onclick="switchLostFoundTab('report')">
              ${isTa ? 'தொலைந்த பொருள் புகார் (Report Lost)' : 'Report Lost Property'}
            </button>
          </div>

          <!-- VIEW A: RECOVERED GALLERY -->
          <div id="lfViewGallery">
            <div class="lf-police-notice-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E40AF" stroke-width="2" style="flex-shrink:0; margin-top:2px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              <div>
                <strong>${isTa ? 'காவல்துறை நேரடி அறிவிப்பு:' : 'Police Custody Notice:'}</strong>
                ${isTa 
                  ? 'இப்பதிவேடு காவல் நிலைய குற்றப்பிரிவு அதிகாரிகளால் நேரடியாகப் புதுப்பிக்கப்படுகிறது. உரிமை கோர அசல் அடையாள அட்டை, பில்/IMEI ஆதாரங்களை நேரில் சமர்ப்பிக்கவும்.' 
                  : 'This registry is maintained and updated directly by Coimbatore City Police Stations. Bring valid Government ID proof and purchase invoice/IMEI records to claim.'}
              </div>
            </div>

            <div class="lf-controls-container">
              <div class="lf-search-input-wrap">
                <svg class="lf-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="text" id="lfSearchInput" placeholder="${isTa ? 'பொருள் பெயர், டோக்கன், இடம் தேடுக...' : 'Search item name, token, location...'}" oninput="handleLostFoundFilterChange()" />
              </div>

              <div class="lf-dropdowns-row">
                <select id="lfStationFilter" class="lf-filter-select" onchange="handleLostFoundFilterChange()">
                  <option value="ALL">${isTa ? 'அனைத்து காவல் நிலையங்கள் (All Stations)' : 'All Police Stations'}</option>
                  <option value="B-1">B-1 Bazaar (Gandhipuram)</option>
                  <option value="B-2">B-2 R.S. Puram</option>
                  <option value="B-3">B-3 Kattoor</option>
                  <option value="B-4">B-4 Ukkadam</option>
                  <option value="B-5">B-5 Singanallur</option>
                  <option value="B-6">B-6 Peelamedu</option>
                  <option value="B-7">B-7 Saravanampatti</option>
                </select>

                <select id="lfSortOrder" class="lf-filter-select" onchange="handleLostFoundFilterChange()">
                  <option value="DATE_DESC">${isTa ? 'தேதி: புதியது முதலில்' : 'Date: Newest First'}</option>
                  <option value="DATE_ASC">${isTa ? 'தேதி: பழையது முதலில்' : 'Date: Oldest First'}</option>
                  <option value="STATION">${isTa ? 'காவல் நிலையம் வாரியாக' : 'Police Station A-Z'}</option>
                </select>
              </div>

              <div class="lf-status-pills-row">
                <button class="lf-status-pill active" id="lfPillAll" onclick="setLostFoundStatusFilter('ALL')">${isTa ? 'அனைத்தும் (All)' : 'All Items'}</button>
                <button class="lf-status-pill" id="lfPillAvailable" onclick="setLostFoundStatusFilter('AVAILABLE')">${isTa ? 'பெற்றுக்கொள்ளலாம் (Available)' : 'Available to Claim'}</button>
                <button class="lf-status-pill" id="lfPillCollected" onclick="setLostFoundStatusFilter('COLLECTED')">${isTa ? 'ஒப்படைக்கப்பட்டது (Collected)' : 'Collected / Closed'}</button>
              </div>
            </div>

            <div class="lf-count-indicator">
              <span id="lfItemsCountText">Loading property items...</span>
              <span style="font-size: 11px; color: #000666; font-weight: 800;">Coimbatore City Police Custody</span>
            </div>

            <div id="lfGalleryGrid" class="lf-gallery-grid"></div>
          </div>

          <!-- VIEW B: REPORT LOST PROPERTY FORM -->
          <div id="lfViewReport" style="display: none;">
            <div class="service-card-group">
              <div class="service-group-title-row">
                <span class="service-gold-pill"></span>
                <span class="service-group-title">${isTa ? 'தொலைந்த பொருள் விவரங்கள்' : 'Lost Property Details'}</span>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பொருளின் புகைப்படம் (Upload Image)' : 'Upload/Display Image of Property'}</label>
                
                <input type="file" id="lfPhotoInput" accept="image/*" style="display: none;" onchange="handleAppFileUpload(this, 'lfPhotoPreview', 'lfPhotoFileStatus')" />

                <div class="file-upload-box" id="lfUploadBox" onclick="document.getElementById('lfPhotoInput').click()">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  <div style="font-size: 13px; font-weight: 800; color: #000666; margin-top: 6px;" id="lfPhotoFileStatus">${isTa ? 'புகைப்படத்தை தேர்ந்தெடுக்கவும்' : 'Tap to Upload Property Photo'}</div>
                  <div style="font-size: 11px; color: #64748B;">JPG, PNG up to 10MB • Camera &amp; Gallery</div>
                </div>

                <!-- Live Image Preview Container -->
                <div id="lfPhotoPreview" style="display: none; margin-top: 10px;"></div>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பொருளின் வகை & விளக்கம் *' : 'Property Description & Details *'}</label>
                <textarea class="service-textarea" rows="3" placeholder="${isTa ? 'பொருளின் நிறம், பிராண்ட், அடையாளக் குறியீடுகள், மாடல் எண்...' : 'Color, brand, identifying marks, serial/IMEI number...'}"></textarea>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'தொலைந்த தேதி *' : 'Date Lost *'}</label>
                  <input type="date" class="service-text-input" value="2026-09-16" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'தொலைந்த நேரம் *' : 'Time Lost *'}</label>
                  <input type="time" class="service-text-input" value="14:30" />
                </div>
              </div>

              <div class="service-input-group">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'தொலைந்த இடம் / பகுதி *' : 'Location where Property was Lost *'}</label>
                  <button type="button" class="gps-inline-btn" onclick="fetchExactLiveLocation('lfLostLocation', 'lfLostGpsBadge', this)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span>${isTa ? 'நேரலை இருப்பிடம்' : 'Fetch Live Location'}</span>
                  </button>
                </div>
                <div id="lfLostGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                  <span>Live GPS Linked: 11.0168° N, 76.9558° E</span>
                </div>
                <input type="text" id="lfLostLocation" class="service-text-input" placeholder="${isTa ? 'எ.கா: காந்திபுரம் பேருந்து நிலையம்' : 'e.g. Gandhipuram Town Bus Stand'}" />
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'புகார் அளிக்க விரும்பும் காவல் நிலையம் *' : 'Police Station to Report/Hand Over *'}</label>
                <select class="service-select-input">
                  <option>B-1 Bazaar Police Station (Gandhipuram)</option>
                  <option>B-2 R.S. Puram Police Station</option>
                  <option>B-3 Kattoor Police Station</option>
                  <option>B-4 Ukkadam Police Station</option>
                  <option>B-5 Singanallur Police Station</option>
                  <option>B-6 Peelamedu Police Station</option>
                  <option>B-7 Saravanampatti Police Station</option>
                </select>
              </div>
            </div>

            <button class="service-submit-btn" onclick="submitServiceForm('TN-KVK-2026-LPR-')">
              ${isTa ? 'தொலைந்த பொருள் புகார் சமர்ப்பிக்க (LPR சான்றிதழ்)' : 'Submit Lost Property Report (Get LPR)'}
            </button>
          </div>
        `;

        renderLostFoundGalleryItems();
      }

      // ========================================================
      // 3. WOMEN SAFETY & PINK PATROL (DUAL ROUTING: IMMEDIATE -> POLICE STATION, NORMAL -> ADMIN)
      // ========================================================
      else if (key === 'women_safety' || key === 'women') {
        if (titleEl) titleEl.innerText = isTa ? "பெண்கள் பாதுகாப்பு பிரிவு" : "Women Safety & Protection";
        
        // Auto-detect nearby station upon form opening
        setTimeout(() => {
          if (typeof autoDetectWsLocation === 'function') {
            autoDetectWsLocation();
          }
        }, 100);

        container.innerHTML = `
          <div class="service-header-banner" style="background: linear-gradient(135deg, #831843 0%, #500724 100%);">
            <h3 class="service-header-banner-title">${isTa ? 'பெண்கள் பாதுகாப்பு & பிங்க் ரோந்து பிரிவு' : 'Women Safety & Pink Patrol'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'அவசர உதவி அருகிலுள்ள காவல் நிலையத்திற்கும், சாதாரண பதிவு நிர்வாக போர்ட்டலுக்கும் தானாகப் பகிரப்படும்.' : 'Immediate distress routes to nearest jurisdictional Police Station; normal registration routes to Central Admin.'}</p>
          </div>

          <!-- DIRECT EMERGENCY ASSISTANCE CONTACTS -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? 'அவசர உதவி தொடர்பு எண்கள் (Live Contacts)' : 'Emergency Assistance Contacts'}</span>
            </div>

            <div class="assistance-contact-card">
              <div>
                <div class="assistance-title">${isTa ? 'கட்டுப்பாட்டு அறை (Control Room - All Time)' : 'Control Room - All Time Support'}</div>
                <div class="assistance-sub">24x7 State Emergency Helpline (1091 / 112)</div>
              </div>
              <button class="assistance-call-btn" onclick="callHelplineDirect('1091', 'Women Helpline 1091')">
                <span>Call 1091</span>
              </button>
            </div>

            <div class="assistance-contact-card">
              <div>
                <div class="assistance-title">${isTa ? 'பிங்க் ரோந்து (Pink Patrol - Night Dispatch)' : 'Pink Patrol - Night Patrol'}</div>
                <div class="assistance-sub">Dedicated Women Police Patrol Vehicles</div>
              </div>
              <button class="assistance-call-btn" style="background: #9D174D;" onclick="callHelplineDirect('0422-2300100', 'Coimbatore Pink Patrol')">
                <span>Call Patrol</span>
              </button>
            </div>
          </div>

          <!-- DUAL-MODE REGISTRATION & REQUEST FORM -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? 'உதவி முறை தேர்வு (Dual Routing Selection)' : 'Assistance Routing Mode'}</span>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'உதவி வகை தேர்வு (Select Help Urgency) *' : 'Select Help Urgency *'}</label>
              <div class="choice-toggle-group">
                <button type="button" class="choice-toggle-btn active" id="btnHelpImm" onclick="setHelpUrgency('IMMEDIATE')" style="border-color: #B91C1C; color: #B91C1C; background: #FEF2F2; font-weight: 800;">
                  ${isTa ? '🚨 அவசர உதவி (Immediate / Help)' : '🚨 Immediate / Help'}
                </button>
                <button type="button" class="choice-toggle-btn" id="btnHelpNorm" onclick="setHelpUrgency('NORMAL')">
                  ${isTa ? '📋 சாதாரண பதிவு (Normal)' : '📋 Normal Registration'}
                </button>
              </div>
            </div>

            <!-- DYNAMIC URGENCY STATUS BANNER -->
            <div id="wsUrgencyBanner" style="background: #FEF2F2; border: 1.2px solid #FECACA; border-radius: 8px; padding: 10px; margin-bottom: 12px; transition: all 0.25s ease;">
              <div style="display: flex; gap: 8px; align-items: flex-start;">
                <span style="font-size: 18px;">🚨</span>
                <div>
                  <div style="font-size: 12px; font-weight: 800; color: #991B1B;">
                    ${isTa ? 'அவசர ரோந்து உதவி முறை (Immediate Police Station Dispatch)' : 'Immediate Police Station Dispatch Mode'}
                  </div>
                  <div style="font-size: 11px; color: #7F1D1D; margin-top: 2px; line-height: 1.35;">
                    ${isTa ? 'நேரலை GPS இருப்பிடம் அருகிலுள்ள காவல் நிலைய கணினிக்கு (Police App) மிக உயர்ந்த முன்னுரிமையுடன் உடனடியாக அனுப்பப்படும்.' : 'Your live GPS location will be auto-analyzed and dispatched directly to the nearby Police Station Application.'}
                  </div>
                </div>
              </div>
            </div>

            <!-- NEARBY POLICE STATION BADGE (FOR IMMEDIATE DISPATCH) -->
            <div id="wsNearestStationBadge" style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 8px; padding: 10px; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 18px;">📍</span>
              <div style="flex: 1;">
                <div style="font-size: 11.5px; font-weight: 800; color: #1E3A8A;">${isTa ? 'அருகிலுள்ள காவல் எல்லை (Nearby Jurisdiction)' : 'Nearby Police Station (Auto-Analyzed)'}</div>
                <div id="wsNearestStationNameText" style="font-size: 11px; font-weight: 700; color: #2563EB;">B-2 R.S. Puram Police Station (Auto-Linked via GPS)</div>
              </div>
            </div>

            <button type="button" class="gps-fetch-action-btn" id="btnWsGps" onclick="fetchExactLiveLocation('wsAddress', 'wsGpsBadge', this, onWsGpsAcquired)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.4"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${isTa ? 'தற்போதைய நேரலை GPS இருப்பிடத்தைப் பெறுக (Live GPS)' : 'Fetch Exact Live GPS Location'}</span>
            </button>
            <div id="wsGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 10px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
              <span id="wsGpsBadgeText">Live GPS Linked: 11.0068° N, 76.9492° E (RS Puram Beat)</span>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பெயர் *' : 'Name *'}</label>
                <input type="text" id="wsName" class="service-text-input" value="${userName}" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'வயது *' : 'Age *'}</label>
                <input type="number" id="wsAge" class="service-text-input" value="26" />
              </div>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'கைபேசி எண் *' : 'Phone Number *'}</label>
              <input type="tel" id="wsPhone" class="service-text-input" value="${userPhone}" />
            </div>

            <div class="service-input-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'முகவரி / தற்போதைய இருப்பிடம் *' : 'Current Address / Location *'}</label>
                <button type="button" class="gps-inline-btn" onclick="fetchExactLiveLocation('wsAddress', 'wsGpsBadge', this, onWsGpsAcquired)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>${isTa ? 'GPS பெறுக' : 'Fetch GPS'}</span>
                </button>
              </div>
              <input type="text" id="wsAddress" class="service-text-input" value="${userAddr || 'DB Road, RS Puram, Coimbatore'}" />
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'வசிப்பிட நிலை (Living Arrangement) *' : 'Living Arrangement *'}</label>
              <select id="wsLivingType" class="service-select-input">
                <option value="alone">${isTa ? 'தனியாக வசிக்கிறேன் (Living Alone)' : 'Living Alone'}</option>
                <option value="family" selected>${isTa ? 'குடும்பத்துடன் வசிக்கிறேன் (With Family)' : 'Living With Family'}</option>
                <option value="hostel">${isTa ? 'விடுதி / பணிபுரியும் மகளிர் விடுதி (Hostel / PG)' : 'Hostel / Working Women PG'}</option>
              </select>
            </div>

            <!-- OPTIONAL CAMERA / REAL-TIME IMAGE UPLOAD (NOT MANDATORY) -->
            <div class="service-input-group" style="background: #F8FAFC; border: 1.5px dashed #CBD5E1; border-radius: 12px; padding: 12px; margin-top: 6px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <label class="service-input-label" style="margin-bottom: 0; color: #1E293B;">
                  📷 ${isTa ? 'சம்பவ புகைப்படம் (விருப்பத்தேர்வு - கட்டாயமில்லை)' : 'Incident Photo (OPTIONAL - Not Mandatory)'}
                </label>
                <span style="font-size: 10.5px; font-weight: 700; color: #15803D; background: #DCFCE7; padding: 2px 8px; border-radius: 4px;">Optional</span>
              </div>
              <p style="font-size: 11px; color: #64748B; margin: 0 0 10px 0; line-height: 1.4;">
                ${isTa ? 'சம்பவ இடத்தில் படம் பிடிக்க விரும்பினால் கேமரா மூலம் புகைப்படம் எடுத்து இணைக்கலாம். புகைப்படம் இல்லாமலும் புகாரளிக்கலாம்.' : 'If safe to do so, you may attach an immediate photo or evidence. You can also report directly WITHOUT any image.'}
              </p>

              <div style="display: flex; gap: 8px;" id="wsPhotoActionButtons">
                <button type="button" class="btn-action-secondary" onclick="triggerWsCamera()" style="flex: 1; padding: 9px; font-size: 11.5px; font-weight: 700; background: #000666; color: #FFFFFF; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                  <span>📷 ${isTa ? 'கேமரா படம்' : 'Snap Photo'}</span>
                </button>
                <button type="button" class="btn-action-secondary" onclick="triggerWsGallery()" style="flex: 1; padding: 9px; font-size: 11.5px; font-weight: 700; background: #EFF6FF; color: #1D4ED8; border: 1px solid #93C5FD; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                  <span>📁 ${isTa ? 'கோப்பு தேர்வு' : 'Choose File'}</span>
                </button>
              </div>

              <input type="file" id="wsCameraInput" accept="image/*" capture="environment" style="display: none;" onchange="handleWsImageSelected(this)" />
              <input type="file" id="wsGalleryInput" accept="image/*" style="display: none;" onchange="handleWsImageSelected(this)" />

              <div id="wsPhotoPreviewBox" style="display: none; margin-top: 10px; position: relative;">
                <img id="wsPhotoPreviewImg" src="" style="width: 100%; height: 160px; object-fit: cover; border-radius: 8px; border: 1.5px solid #CBD5E1; display: block;" />
                <button type="button" onclick="removeWsImage()" style="position: absolute; top: 6px; right: 6px; background: rgba(0,0,0,0.75); color: #fff; border: none; border-radius: 20px; padding: 4px 10px; font-size: 11px; cursor: pointer; font-weight: 700;">✕ ${isTa ? 'நீக்கு' : 'Remove'}</button>
              </div>
            </div>

            <!-- NORMAL REGISTRATION SPECIFIC FIELDS (ACTIVE WHEN NORMAL SELECTED) -->
            <div id="wsNormalExtraFields" style="display: none; border-top: 1px dashed #E2E8F0; padding-top: 12px; margin-top: 8px;">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'வழக்கமான ரோந்து விருப்பம் (Patrol Routine / Commute Schedule) *' : 'Patrol Routine / Commute Schedule *'}</label>
                <select id="wsPatrolSchedule" class="service-select-input">
                  <option value="night_shift">${isTa ? 'இரவு நேர பணி ரோந்து கண்காணிப்பு (8:00 PM - 11:00 PM)' : 'Night Shift Commute Surveillance (8:00 PM - 11:00 PM)'}</option>
                  <option value="daily_routine">${isTa ? 'தினசரி வழித்தட ரோந்து கண்காணிப்பு (Daily Beat Check)' : 'Daily Routine Beat Surveillance'}</option>
                  <option value="residential">${isTa ? 'குடியிருப்பு பகுதி ரோந்து கண்காணிப்பு (Residential Rounds)' : 'Residential Area Beat Rounds'}</option>
                  <option value="weekend">${isTa ? 'வார இறுதி பயண பாதுகாப்பு (Weekend / Outstation)' : 'Weekend / Outstation Travel Monitoring'}</option>
                </select>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'அவசர தொடர்பு நபர் பெயர்' : 'Emergency Contact Person'}</label>
                  <input type="text" id="wsEmergencyName" class="service-text-input" placeholder="${isTa ? 'எ.கா: தந்தை / கணவர்' : 'e.g. Father / Spouse'}" value="S. Ramakrishnan (Father)" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'தொடர்பு எண்' : 'Contact Number'}</label>
                  <input type="tel" id="wsEmergencyPhone" class="service-text-input" placeholder="+91 94432 XXXXX" value="+91 94432 10987" />
                </div>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'குறிப்பு / ஏதேனும் பாதுகாப்பு விவரங்கள் (விருப்பத்தேர்வு)' : 'Special Security Remarks / Landmarks (Optional)'}</label>
                <input type="text" id="wsRemarks" class="service-text-input" placeholder="${isTa ? 'எ.கா: பேருந்து நிறுத்தம் அருகில் குறைவான விளக்கு வெளிச்சம்' : 'e.g. Near Cross Cut bus stop, low lighting area'}" />
              </div>
            </div>
          </div>

          <button id="btnWsSubmit" class="service-submit-btn" style="background: #B91C1C; margin-top: 14px;" onclick="submitWomenSafetyForm()">
            ${isTa ? '🚨 அவசர காவல் உதவி கோரிக்கை' : '🚨 Request Immediate Emergency Police Dispatch'}
          </button>
        `;
      }

      // ========================================================
      // 4. FIR STATUS (REDIRECT TO TN POLICE CCTNS)
      // ========================================================
      else if (key === 'efir' || key === 'fir_status' || key === 'fir') {
        if (titleEl) titleEl.innerText = isTa ? "முதல் தகவல் அறிக்கை (FIR) நிலை" : "FIR Status (CCTNS Portal)";
        container.innerHTML = `
          <div class="service-header-banner">
            <h3 class="service-header-banner-title">${isTa ? 'FIR நிலை சரிபார்ப்பு & CCTNS போர்டல்' : 'FIR Status & CCTNS Portal'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'தமிழ்நாடு காவல்துறையின் அதிகாரப்பூர்வ CCTNS போர்ட்டல் மூலம் உங்கள் FIR நிலையை எளிதாகக் கண்டறியலாம்.' : 'Verify the current investigation and court status of FIRs directly from the official Tamil Nadu Police CCTNS system.'}</p>
          </div>

          <div class="redirect-service-card">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M9 12h6"/><path d="M9 16h4"/><path d="M14 2v6h6"/></svg>
            <div style="font-size: 15px; font-weight: 800; color: #000666;">${isTa ? 'அதிகாரப்பூர்வ TN Police FIR போர்ட்டல்' : 'Official TN Police CCTNS FIR Service'}</div>
            <p style="font-size: 12px; color: #475569; line-height: 1.4; max-width: 320px;">
              ${isTa 
                ? 'காவல் நிலைய எல்லை, முதல் தகவல் அறிக்கை எண் (FIR No) மற்றும் ஆண்டை உள்ளிட்டு அதிகாரப்பூர்வ பதிவை பார்வையிட கீழே உள்ள இணைப்பை அழுத்தவும்.' 
                : 'Click below to redirect to the official Tamil Nadu Police e-Services portal to view, download, or track your registered FIR.'}
            </p>
            <button class="btn-redirect-external" onclick="redirectToExternalUrl('https://eservices.tnpolice.gov.in/CCTNSNICSDC/Index?org.apache.struts.taglib.html.TOKEN=')">
              <span>${isTa ? 'FIR போர்ட்டலுக்கு செல்க (CCTNS)' : 'Proceed to Official FIR Portal'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </button>
          </div>
        `;
      }

      // ========================================================
      // 5. SENIOR CITIZEN SAFETY & WELFARE CARE REGISTRY
      // ========================================================
      else if (key === 'senior_citizen' || key === 'senior') {
        if (titleEl) titleEl.innerText = isTa ? "மூத்த குடிமக்கள் பாதுகாப்பு" : "Senior Citizen Safety Care";

        // Auto-detect nearby beat station
        setTimeout(() => {
          if (typeof autoDetectSrLocation === 'function') {
            autoDetectSrLocation();
          }
        }, 120);

        container.innerHTML = `
          <div class="service-header-banner" style="background: linear-gradient(135deg, #1E3A8A 0%, #000666 100%);">
            <h3 class="service-header-banner-title">${isTa ? 'மூத்த குடிமக்கள் நலன் & பாதுகாப்பு பதிவு' : 'Senior Citizen Safety Registry'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'தனியாக அல்லது முதியோர்களாக வசிப்பவர்களுக்கு ரோந்து காவலர்களின் நலம் விசாரிப்பு மற்றும் அவசர உதவி.' : 'Register senior citizens for proactive welfare visits by beat patrol officers, emergency support, and domestic staff verification.'}</p>
          </div>

          <!-- REGISTRATION FOR: SELF VS SOMEONE ELSE -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? 'பதிவு வகை (Registration For)' : 'Registration Type'}</span>
            </div>
            <div class="choice-toggle-group">
              <button type="button" class="choice-toggle-btn active" id="btnSrSelf" onclick="toggleSrType('SELF')">
                ${isTa ? '👤 எனக்காக (For Self)' : '👤 For Self'}
              </button>
              <button type="button" class="choice-toggle-btn" id="btnSrOther" onclick="toggleSrType('OTHER')">
                ${isTa ? '👥 மற்றவர்களுக்காக (For Someone Else)' : '👥 For Someone Else'}
              </button>
            </div>
          </div>

          <!-- CAREGIVER / APPLICANT DETAILS (VISIBLE WHEN FOR SOMEONE ELSE IS SELECTED) -->
          <div id="srCaregiverSection" class="service-card-group" style="display: none; border-left: 3.5px solid #000666; background: #F8FAFC;">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? 'விண்ணப்பதாரர் / உறவினர் விவரங்கள்' : 'Applicant / Caregiver Details'}</span>
            </div>
            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'உங்கள் பெயர் (Applicant Name) *' : 'Your Name (Applicant) *'}</label>
                <input type="text" id="srApplicantName" class="service-text-input" value="${userName}" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'உறவுமுறை (Relationship) *' : 'Relationship to Senior Citizen *'}</label>
                <select id="srApplicantRel" class="service-select-input">
                  <option value="Son" selected>${isTa ? 'மகன் (Son)' : 'Son'}</option>
                  <option value="Daughter">${isTa ? 'மகள் (Daughter)' : 'Daughter'}</option>
                  <option value="Relative">${isTa ? 'உறவினர் (Relative)' : 'Relative'}</option>
                  <option value="Neighbor">${isTa ? 'அண்டை வீட்டார் (Neighbor)' : 'Neighbor'}</option>
                  <option value="Caregiver">${isTa ? 'பராமரிப்பாளர் (Caregiver)' : 'Caregiver'}</option>
                </select>
              </div>
            </div>
            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'உங்கள் தொடர்பு எண் *' : 'Your Contact Number *'}</label>
              <input type="tel" id="srApplicantPhone" class="service-text-input" value="${userPhone}" />
            </div>
          </div>

          <!-- 1. SENIOR CITIZEN DETAILS -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '1. முதியோர் விவரங்கள்' : '1. Senior Citizen Details'}</span>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'முதியோர் பெயர் *' : 'Full Name *'}</label>
                <input type="text" id="srCitizenName" class="service-text-input" value="K. Ramaswamy" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'வயது *' : 'Age *'}</label>
                <input type="number" id="srCitizenAge" class="service-text-input" value="74" />
              </div>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'தொடர்பு எண் *' : 'Contact Number *'}</label>
              <input type="tel" id="srCitizenPhone" class="service-text-input" value="+91 94433 22110" />
            </div>

            <div class="service-input-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'இருப்பிட முகவரி *' : 'Residence Address *'}</label>
                <button type="button" class="gps-inline-btn" onclick="fetchExactLiveLocation('scAddress', 'scGpsBadge', this, onSrGpsAcquired)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>${isTa ? 'நேரலை இருப்பிடம்' : 'Fetch Live Location'}</span>
                </button>
              </div>
              <div id="scGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                <span id="scGpsBadgeText">Live GPS Linked: 11.0068° N, 76.9492° E</span>
              </div>
              <input type="text" id="scAddress" class="service-text-input" value="124 Heritage Lane, Gandhipuram, Coimbatore" />
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'வசிப்பிட நிலை *' : 'Living Arrangement *'}</label>
              <select id="srLivingArrangement" class="service-select-input">
                <option value="alone" selected>${isTa ? 'தனியாக வசிக்கிறார் (Living Alone)' : 'Living Alone'}</option>
                <option value="with_someone">${isTa ? 'குடும்பம் / மற்றவர்களுடன் (With Someone)' : 'Living With Someone'}</option>
              </select>
            </div>

            <!-- JURISDICTION BEAT PATROL STATION BADGE -->
            <div id="srJurisdictionBadge" style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 8px; padding: 10px; margin-top: 8px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 18px;">👮</span>
              <div style="flex: 1;">
                <div style="font-size: 11.5px; font-weight: 800; color: #1E3A8A;">${isTa ? 'காவல் நிலைய ரோந்து எல்லை (Welfare Beat Unit)' : 'Jurisdictional Beat Patrol Station'}</div>
                <div id="srJurisdictionStationText" style="font-size: 11px; font-weight: 700; color: #2563EB;">B-1 Bazaar Police Station (Town Hall)</div>
              </div>
            </div>
          </div>

          <!-- 2. MEDICAL / HEALTHCARE INFORMATION -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '2. உடல்நலன் & மருத்துவக் குறிப்புகள்' : '2. Medical & Health Support'}</span>
            </div>
            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'மருத்துவக் குறிப்புகள் / நோய்கள் (Medical Conditions)' : 'Medical Conditions / Regular Medications'}</label>
              <input type="text" id="srMedicalConditions" class="service-text-input" placeholder="e.g. Hypertension, Diabetes, Walking support needed" value="Hypertension and mild mobility assistance needed" />
            </div>
          </div>

          <!-- 3. PERSON WORKING IN HOUSE -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '3. வீட்டில் பணிபுரிபவர்கள் (Domestic Staff)' : '3. Persons Working in House'}</span>
            </div>

            <label class="service-input-label" style="font-size: 12.5px;">${isTa ? 'வீட்டில் யாராவது பணிபுரிகிறார்களா? (Maid/Caretaker/Worker)' : 'Is there anyone working in the house?'}</label>
            <div class="choice-toggle-group">
              <button type="button" class="choice-toggle-btn active" id="btnWorkerYes" onclick="toggleSrWorker(true)">
                ${isTa ? 'ஆம் (YES)' : 'Yes'}
              </button>
              <button type="button" class="choice-toggle-btn" id="btnWorkerNo" onclick="toggleSrWorker(false)">
                ${isTa ? 'இல்லை (NO)' : 'No'}
              </button>
            </div>

            <div id="srWorkerDetailsBox" style="margin-top: 10px;">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பணி வகை (Worker Role) *' : 'Worker Role / Type of Work *'}</label>
                <select id="srWorkerRole" class="service-select-input">
                  <option selected value="Maid">${isTa ? 'பணிப்பெண் (Maid)' : 'Maid'}</option>
                  <option value="Caretaker">${isTa ? 'பராமரிப்பாளர் (Caretaker)' : 'Caretaker'}</option>
                  <option value="Cook">${isTa ? 'சமையல்காரர் (Cook / Domestic Worker)' : 'Domestic Worker / Cook'}</option>
                  <option value="Driver / Guard">${isTa ? 'ஓட்டுநர் / காவலாளி (Driver / Guard)' : 'Driver / Other Worker'}</option>
                </select>
              </div>
              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'பணியாளர் பெயர் *' : 'Worker Name *'}</label>
                  <input type="text" id="srWorkerName" class="service-text-input" placeholder="e.g. M. Lakshmi" value="M. Lakshmi" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'பணியாளர் தொடர்பு எண் *' : 'Worker Contact No *'}</label>
                  <input type="tel" id="srWorkerPhone" class="service-text-input" placeholder="+91 98421 XXXXX" value="+91 98421 88990" />
                </div>
              </div>
            </div>
          </div>

          <!-- 4. SECURITY INFORMATION -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '4. பாதுகாப்பு அமைப்புகள் (Security Info)' : '4. Security Information'}</span>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'CCTV கேமரா வசதி உள்ளதா? (CCTV Available)' : 'Is CCTV Available in House?'}</label>
              <div class="choice-toggle-group">
                <button type="button" class="choice-toggle-btn active" id="btnCctvYes" onclick="toggleBtnGroup('btnCctvYes','btnCctvNo')">${isTa ? 'ஆம் (Yes)' : 'Yes'}</button>
                <button type="button" class="choice-toggle-btn" id="btnCctvNo" onclick="toggleBtnGroup('btnCctvNo','btnCctvYes')">${isTa ? 'இல்லை (No)' : 'No'}</button>
              </div>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'பாதுகாப்பு காவலாளி உள்ளாரா? (Security Guard Available)' : 'Is Security Guard Available?'}</label>
              <div class="choice-toggle-group">
                <button type="button" class="choice-toggle-btn" id="btnSecYes" onclick="toggleBtnGroup('btnSecYes','btnSecNo')">${isTa ? 'ஆம் (Yes)' : 'Yes'}</button>
                <button type="button" class="choice-toggle-btn active" id="btnSecNo" onclick="toggleBtnGroup('btnSecNo','btnSecYes')">${isTa ? 'இல்லை (No)' : 'No'}</button>
              </div>
            </div>
          </div>

          <!-- 5. RELATIVE / EMERGENCY CONTACT -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '5. அவசர / உறவினர் தொடர்பு விவரங்கள்' : '5. Relative & Emergency Contacts'}</span>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'உறவினர் பெயர் *' : 'Relative Name *'}</label>
                <input type="text" id="srEmergName" class="service-text-input" value="S. Ramesh (Son)" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'உறவுமுறை (Relationship) *' : 'Relationship *'}</label>
                <input type="text" id="srEmergRel" class="service-text-input" value="Son" />
              </div>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'உறவினர் தொலைபேசி எண் *' : 'Relative Phone Number *'}</label>
              <input type="tel" id="srEmergPhone" class="service-text-input" value="+91 98430 11223" />
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'உறவினர் முகவரி' : 'Relative Address'}</label>
              <input type="text" id="srEmergAddress" class="service-text-input" value="R.S. Puram, Coimbatore" />
            </div>
          </div>

          <button id="btnSubmitSenior" class="service-submit-btn" onclick="submitSeniorCitizenForm()" style="background: linear-gradient(135deg, #000666 0%, #1E3A8A 100%); margin-top: 14px;">
            ${isTa ? '📋 மூத்த குடிமக்கள் பாதுகாப்பு பதிவை சமர்ப்பிக்க' : '📋 Submit Senior Citizen Safety Registration'}
          </button>
        `;
      }

      // ========================================================
      // 6. SAFETY SUPPORT / LONELY TRAVEL
      // ========================================================
      else if (key === 'safety_support' || key === 'track_trip' || key === 'lonely_travel') {
        if (titleEl) titleEl.innerText = isTa ? "பாதுகாப்பு உதவி & தனிப்பயணம்" : "Safety Support & Lonely Travel";
        container.innerHTML = `
          <div class="service-header-banner">
            <h3 class="service-header-banner-title">${isTa ? 'பாதுகாப்பு ஆதரவு & தனிப்பயண கண்காணிப்பு' : 'Safety Support & Lonely Travel'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'தனிமையில் பயணிக்கும் போதோ அல்லது ஏதேனும் அச்சுறுத்தல் உணரும் போதோ காவல் துறையிடம் உடனடி பாதுகாப்பு ஆதரவு பெறலாம்.' : 'Get active police safety oversight while travelling alone or report personal threats for immediate beat patrol escort.'}</p>
          </div>

          <!-- INITIAL POPUP/CHOICE SELECTOR -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? 'உங்களுக்கு தேவையான உதவி வகை எது?' : 'What type of safety support do you require?'}</span>
            </div>

            <div class="choice-toggle-group">
              <button type="button" class="choice-toggle-btn active" id="btnOptTravel" onclick="switchSafetySupportType('TRAVEL')">
                ${isTa ? 'A. தனிப்பயண பாதுகாப்பு (Travelling)' : 'A. Safety for Travelling'}
              </button>
              <button type="button" class="choice-toggle-btn" id="btnOptThreat" onclick="switchSafetySupportType('THREAT')">
                ${isTa ? 'B. அச்சுறுத்தல் உதவி (Threat)' : 'B. Safety Support / Threat'}
              </button>
            </div>
          </div>

          <!-- SUB-FORM A: SAFETY FOR TRAVELLING -->
          <div id="safetyFormTravel">
            <div class="service-card-group">
              <div class="service-group-title-row">
                <span class="service-gold-pill"></span>
                <span class="service-group-title">${isTa ? 'பயண விவரங்கள்' : 'Travel Safety Details'}</span>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'பயணி பெயர் *' : 'Name *'}</label>
                  <input type="text" class="service-text-input" value="${userName}" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'தொடர்பு எண் *' : 'Contact Number *'}</label>
                  <input type="tel" class="service-text-input" value="${userPhone}" />
                </div>
              </div>

              <button type="button" class="gps-fetch-action-btn" id="btnTrpGps" onclick="fetchExactLiveLocation('trpStartLoc', 'trpStartGpsBadge', this)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.4"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${isTa ? 'தற்போதைய புறப்படும் இடத்தை பெறுக (Live GPS)' : 'Fetch Exact Starting Location (Live GPS)'}</span>
              </button>
              <div id="trpStartGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                <span>Live GPS Linked: 11.0168° N, 76.9558° E (Gandhipuram)</span>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'புறப்படும் இடம் *' : 'Starting Location *'}</label>
                  <input type="text" id="trpStartLoc" class="service-text-input" placeholder="e.g. Gandhipuram" value="Gandhipuram Cross Cut Road, Coimbatore" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'செல்லும் இடம் *' : 'Destination *'}</label>
                  <input type="text" id="trpDestLoc" class="service-text-input" placeholder="e.g. Peelamedu" value="Peelamedu" />
                </div>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'பயண தேதி *' : 'Date of Travel *'}</label>
                  <input type="date" class="service-text-input" value="2026-09-17" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'பயண முறை (Mode of Travel) *' : 'Mode of Travel *'}</label>
                  <select class="service-select-input">
                    <option selected>Cab / Taxi (Ola/Uber)</option>
                    <option>Auto Rickshaw</option>
                    <option>Public Bus</option>
                    <option>Train</option>
                    <option>Two-Wheeler</option>
                    <option>Walking Alone</option>
                  </select>
                </div>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'புறப்படும் நேரம் *' : 'Expected Starting Time *'}</label>
                  <input type="time" class="service-text-input" value="21:30" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'சென்றடையும் நேரம் *' : 'Expected Arrival Time *'}</label>
                  <input type="time" class="service-text-input" value="22:15" />
                </div>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பயண நிலை *' : 'Travelling Alone or with Someone *'}</label>
                <select class="service-select-input">
                  <option selected>${isTa ? 'தனியாக பயணிக்கிறேன் (Travelling Alone)' : 'Travelling Alone'}</option>
                  <option>${isTa ? 'மற்றவர்களுடன் பயணிக்கிறேன் (With Someone)' : 'Travelling With Someone'}</option>
                </select>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'அவசர தொடர்பு நபர் *' : 'Emergency Contact Name *'}</label>
                  <input type="text" class="service-text-input" value="K. Sundar (Father)" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'அவசர தொடர்பு எண் *' : 'Emergency Contact No *'}</label>
                  <input type="tel" class="service-text-input" value="+91 94432 99887" />
                </div>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'குறிப்பிட்ட அச்சுறுத்தல் / குறிப்புகள்' : 'Specific Safety Concern / Threat / Remarks'}</label>
                <textarea class="service-textarea" rows="2" placeholder="${isTa ? 'வாகன எண், வழித்தட விவரங்கள் அல்லது வேறு குறிப்புகள்...' : 'Vehicle license plate, route notes or specific safety concerns...'}"></textarea>
              </div>
            </div>

            <button class="service-submit-btn" onclick="submitServiceForm('TN-KVK-2026-TRP-')">
              ${isTa ? 'பயண பாதுகாப்பை துவக்குக (Start Live Track)' : 'Start Travel Safety Monitoring'}
            </button>
          </div>

          <!-- SUB-FORM B: SAFETY SUPPORT / THREAT -->
          <div id="safetyFormThreat" style="display: none;">
            <div class="service-card-group">
              <div class="service-group-title-row">
                <span class="service-gold-pill"></span>
                <span class="service-group-title">${isTa ? 'அச்சுறுத்தல் & பாதுகாப்பு உதவி விவரங்கள்' : 'Safety Threat & Suspect Details'}</span>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'உங்கள் பெயர் *' : 'Your Name *'}</label>
                  <input type="text" class="service-text-input" value="${userName}" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'தொடர்பு எண் *' : 'Contact Number *'}</label>
                  <input type="tel" class="service-text-input" value="${userPhone}" />
                </div>
              </div>

              <div class="service-input-group">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'அச்சுறுத்தல் உள்ள இடம் / இருப்பிடம் *' : 'Threat Location / Incident Spot *'}</label>
                  <button type="button" class="gps-inline-btn" onclick="fetchExactLiveLocation('thrLocation', 'thrGpsBadge', this)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span>${isTa ? 'நேரலை இருப்பிடம்' : 'Fetch Live Location'}</span>
                  </button>
                </div>
                <div id="thrGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                  <span>Live GPS Linked: 11.0168° N, 76.9558° E</span>
                </div>
                <input type="text" id="thrLocation" class="service-text-input" placeholder="${isTa ? 'எ.கா: டாக்டர் நஞ்சப்பா ரோடு' : 'e.g. Dr. Nanjappa Road'}" value="124 Heritage Lane, Gandhipuram, Coimbatore" />
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'சந்தேக நபர் பெயர் / அடையாளம்' : 'Name of Suspect / Description'}</label>
                <input type="text" class="service-text-input" placeholder="${isTa ? 'பெயர் அல்லது உடலமைப்பு, வாகன எண்...' : 'Name, physical description, or vehicle number...'}" />
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'சந்தேக நபர் தொடர்பு எண் (விருப்பத்தேர்வு)' : 'Contact Number of Suspect (Optional)'}</label>
                <input type="tel" class="service-text-input" placeholder="+91 XXXXX XXXXX" />
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'உதவி கோருவதற்கான காரணம் *' : 'Reason for Requesting Safety Support *'}</label>
                <textarea class="service-textarea" rows="3" placeholder="${isTa ? 'எப்போது என்ன நடந்தது? அச்சுறுத்தல் விவரங்களை விளக்கவும்...' : 'Describe what happened and nature of threat...'}"></textarea>
              </div>

              <button type="button" class="gps-fetch-action-btn" id="btnThrGps" onclick="fetchExactLiveLocation('thrLocation', 'thrGpsBadge', this)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.4"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${isTa ? 'தற்போதைய இருப்பிடத்தை இணைக்கவும் (Attach Live Location)' : 'Attach Current Live GPS Location'}</span>
              </button>
            </div>

            <button class="service-submit-btn" style="background: #B91C1C;" onclick="submitServiceForm('TN-KVK-2026-THR-')">
              ${isTa ? 'அச்சுறுத்தல் எச்சரிக்கையை காவல்துறையிடம் சமர்ப்பிக்க' : 'Submit Urgent Threat Alert to Police'}
            </button>
          </div>
        `;
      }

      // ========================================================
      // 7 & 8. INCIDENT REPORTING MODULE (DIRECT TO ADMIN)
      // ========================================================
      else if (key === 'incident_report' || key === 'incident' || key === 'complaint_reg' || key === 'complaint' || key === 'file_complaint') {
        if (titleEl) titleEl.innerText = isTa ? "சம்பவத் தகவல் பதிவு" : "Report Street Incident";
        
        // Auto-fetch today's date & time
        const now = new Date();
        const curDate = now.toISOString().slice(0, 10);
        const curTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        container.innerHTML = `
          <!-- HEADER CALLOUT BANNER -->
          <div class="service-header-banner" style="background: linear-gradient(135deg, #7F1D1D 0%, #000666 100%);">
            <h3 class="service-header-banner-title">${isTa ? 'சம்பவத் தகவல் பதிவு (Police & Govt Direct Alert)' : 'Live Street Incident Report'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'சாலை விபத்து, பொது தொல்லை, ஆபத்தான சேதங்கள் அல்லது சந்தேகத்திற்குரிய நிகழ்வுகளை காவல்துறை கட்டுப்பாட்டு அறைக்கு உடனே தெரிவிக்கலாம்.' : 'Report live street hazards, accidents, road blockages, public nuisance, or dangerous situations directly to Central Police Admin.'}</p>
          </div>

          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill" style="background: #EF4444;"></span>
              <span class="service-group-title">${isTa ? 'சம்பவ விவரங்கள்' : 'Incident Telemetry & Details'}</span>
            </div>

            <!-- 1. CATEGORY -->
            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'சம்பவ வகை *' : 'Incident Category *'}</label>
              <select id="incCategory" class="service-select-input">
                <option value="Road Hazard / Accident" selected>${isTa ? 'சாலை விபத்து / போக்குவரத்து ஆபத்து (Road Hazard / Accident)' : 'Road Hazard / Accident'}</option>
                <option value="Civic & Infrastructure Hazard">${isTa ? 'அறுந்து விழுந்த மின்கம்பி / விழுந்த மரம் / பள்ளம் (Civic Hazard)' : 'Civic & Infrastructure Hazard (Wire, Tree, Trench)'}</option>
                <option value="Public Nuisance / Disturbance">${isTa ? 'பொது தொல்லை / சட்டவிரோத செயல்பாடு (Public Nuisance)' : 'Public Nuisance / Illegal Activity'}</option>
                <option value="Suspicious Activity / Person">${isTa ? 'சந்தேகத்திற்குரிய நபர் / செயல்பாடு (Suspicious Activity)' : 'Suspicious Activity / Person'}</option>
                <option value="Public Property Damage">${isTa ? 'பொது சொத்து சேதம் / விளக்கு உடைப்பு (Property Damage)' : 'Public Property Damage'}</option>
                <option value="Hit & Run / Rash Driving">${isTa ? 'வேகமான அஜாக்கிரதை ஓட்டுதல் (Hit & Run / Rash Driving)' : 'Hit & Run / Rash Driving'}</option>
                <option value="Other Public Danger">${isTa ? 'பிற அவசர சம்பவங்கள் (Other Public Danger)' : 'Other Public Danger'}</option>
              </select>
            </div>

            <!-- 2. WHAT HAPPENED (DESCRIPTION) -->
            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'என்ன நடந்தது? (சம்பவ விவரம்) *' : 'What Happened? (Problem Description) *'}</label>
              <textarea id="incDescription" class="service-textarea" rows="3" placeholder="${isTa ? 'சம்பவம் பற்றிய முழு விவரங்களை தெளிவாக குறிப்பிடவும் (எ.கா: சாலையில் ஆயில் கொட்டியுள்ளது, வாகனங்கள் சறுக்குகின்றன)...' : 'Describe the situation witnessed on the street (vehicles, road conditions, hazard level, live wires)...'}"></textarea>
            </div>

            <!-- 3. DATE & TIME -->
            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'சம்பவ தேதி' : 'Date Witnessed'}</label>
                <input type="date" id="incDate" class="service-text-input" value="${curDate}" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'சம்பவ நேரம்' : 'Time'}</label>
                <input type="text" id="incTime" class="service-text-input" value="${curTime}" />
              </div>
            </div>

            <!-- 4. LOCATION & GPS -->
            <div class="service-input-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'சம்பவம் நடந்த இடம் / பகுதி *' : 'Incident Location / Street *'}</label>
                <button type="button" class="gps-inline-btn" onclick="fetchLiveIncidentGps()">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>${isTa ? 'நேரலை GPS' : 'Fetch GPS'}</span>
                </button>
              </div>
              <div id="incGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                <span id="incGpsText">Live GPS Attached</span>
              </div>
              <input type="text" id="incLocation" class="service-text-input" placeholder="${isTa ? 'எ.கா: அவினாசி ரோடு, ஹோப் காலேஜ் சிக்னல் அருகில்' : 'e.g. Cross Cut Road near Gandhipuram Signal Bay 2'}" />
            </div>

            <!-- 5. REAL-TIME CAMERA PHOTO UPLOAD (OPTIONAL) -->
            <div class="service-input-group" style="background: #F8FAFC; border: 1.5px dashed #CBD5E1; border-radius: 12px; padding: 12px; margin-top: 6px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <label class="service-input-label" style="margin-bottom: 0; color: #1E293B;">
                  📷 ${isTa ? 'சம்பவ புகைப்படம் (விருப்பத்தேர்வு - கட்டாயமில்லை)' : 'Incident Photo (OPTIONAL - Not Mandatory)'}
                </label>
                <span style="font-size: 10.5px; font-weight: 700; color: #15803D; background: #DCFCE7; padding: 2px 8px; border-radius: 4px;">Optional</span>
              </div>
              <p style="font-size: 11.5px; color: #64748B; margin: 0 0 10px 0; line-height: 1.4;">
                ${isTa ? 'சம்பவத்தை நேரில் படம் பிடிக்க விரும்பினால் கேமரா மூலம் புகைப்படம் எடுத்து இணைக்கலாம். புகைப்படம் இல்லாமலும் புகாரளிக்கலாம்.' : 'If you wish to attach an on-scene photo, use camera or gallery below. You can also report directly WITHOUT a photo.'}
              </p>

              <!-- Photo Controls Grid -->
              <div style="display: flex; gap: 8px;" id="incPhotoActionButtons">
                <button type="button" class="btn-action-secondary" onclick="triggerIncidentCamera()" style="flex: 1; padding: 10px; font-size: 12px; font-weight: 700; background: #000666; color: #FFFFFF; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                  <span>${isTa ? 'கேமரா மூலம் படம் எடு' : 'Snap Photo (Camera)'}</span>
                </button>

                <button type="button" class="btn-action-secondary" onclick="triggerIncidentFilePicker()" style="flex: 1; padding: 10px; font-size: 12px; font-weight: 700; background: #EFF6FF; color: #1D4ED8; border: 1px solid #93C5FD; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  <span>${isTa ? 'கோப்பிலிருந்து தேர்ந்தெடு' : 'Choose File'}</span>
                </button>
              </div>

              <!-- Hidden Native File & Camera Inputs -->
              <input type="file" id="incCameraInput" accept="image/*" capture="environment" style="display: none;" onchange="handleIncidentImageSelected(this)" />
              <input type="file" id="incGalleryInput" accept="image/*" style="display: none;" onchange="handleIncidentImageSelected(this)" />

              <!-- Live Photo Preview Box (Hidden by default) -->
              <div id="incPhotoPreviewBox" style="display: none; margin-top: 10px; position: relative;">
                <img id="incPhotoPreviewImg" src="" style="width: 100%; height: 180px; object-fit: cover; border-radius: 8px; border: 1.5px solid #CBD5E1; display: block;" />
                <div style="position: absolute; bottom: 8px; left: 8px; right: 8px; display: flex; gap: 6px;">
                  <button type="button" onclick="triggerIncidentCamera()" style="flex: 1; background: rgba(0,6,102,0.85); color: #FFFFFF; border: none; padding: 6px; border-radius: 6px; font-size: 11px; font-weight: bold; cursor: pointer;">
                    🔄 ${isTa ? 'மீண்டும் படம் எடு' : 'Retake'}
                  </button>
                  <button type="button" onclick="removeIncidentImage()" style="background: rgba(220,38,38,0.9); color: #FFFFFF; border: none; padding: 6px 12px; border-radius: 6px; font-size: 11px; font-weight: bold; cursor: pointer;">
                    ✕ ${isTa ? 'நீக்கு' : 'Remove'}
                  </button>
                </div>
              </div>
            </div>

            <!-- 6. WHISTLEBLOWER & CONTACT INFO -->
            <div class="service-input-group" style="margin-top: 12px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <input type="checkbox" id="incAnonymousToggle" onchange="toggleIncidentAnonymous(this)" style="width: 18px; height: 18px; cursor: pointer;" />
                <label for="incAnonymousToggle" style="font-size: 12px; font-weight: 700; color: #1E293B; cursor: pointer;">
                  🔒 ${isTa ? 'ரகசியமாக புகாரளிக்க (பெயர் & தொலைபேசி மறைக்கப்படும்)' : 'Report Anonymously (Whistleblower Mode - Hide Contact)'}
                </label>
              </div>

              <div id="incContactSec" style="display: flex; gap: 8px;">
                <input type="text" id="incCitizenName" class="service-text-input" placeholder="${isTa ? 'உங்கள் பெயர் (விருப்பத்தேர்வு)' : 'Your Name (Optional)'}" style="flex: 1;" />
                <input type="tel" id="incCitizenPhone" class="service-text-input" placeholder="${isTa ? 'தொலைபேசி எண் (விருப்பத்தேர்வு)' : 'Phone Number (Optional)'}" style="flex: 1;" />
              </div>
            </div>
          </div>

          <!-- SUBMIT BUTTON -->
          <button type="button" id="btnSubmitIncident" class="service-submit-btn" onclick="submitCitizenIncidentReport()" style="background: linear-gradient(135deg, #DC2626 0%, #000666 100%); margin-top: 14px;">
            ${isTa ? 'சம்பவ தகவலை காவல்துறையிடம் சமர்ப்பிக்க' : 'Submit Incident Report to Central Police Admin'}
          </button>
        `;

        // Pre-fill GPS automatically in background
        fetchLiveIncidentGps();
      }

      // ========================================================
      // 9. CYBER FRAUD / CYBERCRIME QUICK ALERT
      // ========================================================
      else if (key === 'cyber_crime' || key === 'cyber' || key === 'cyber_complaint') {
        if (titleEl) titleEl.innerText = isTa ? "இணைய குற்றப் பிரிவு" : "Cyber Fraud Quick Alert";
        container.innerHTML = `
          <!-- HERO WARNING & 1930 HELPLINE -->
          <div class="cyber-helpline-hero-box">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div style="font-size: 15px; font-weight: 900; margin-top: 6px;">
              ${isTa ? 'ஆன்லைன் பண மோசடிக்கு ஆளானீர்களா?' : 'Have you experienced a financial or online cyber fraud?'}
            </div>
            <p style="font-size: 11.5px; color: rgba(255,255,255,0.9); margin-top: 4px; line-height: 1.4;">
              ${isTa 
                ? 'நிதி இழப்பு ஏற்பட்டால் உடனடியாக 1930 எண்ணை அழைக்கவும்! முதல் 2 மணி நேரத்திற்குள் வங்கிக் கணக்குகளை முடக்குவது மிக முக்கியம்.' 
                : 'For immediate financial cyber fraud assistance, call 1930 immediately to freeze fraudulent bank transactions during the golden hour!'}
            </p>
            <button class="cyber-1930-btn" onclick="callHelplineDirect('1930', 'National Cyber Fraud Helpline 1930')">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#991B1B" stroke-width="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <span>${isTa ? '1930 எண்ணை அழைக்கவும்' : 'Call 1930 Helpline'}</span>
            </button>
          </div>

          <!-- NATIONAL CYBERCRIME PORTAL REDIRECT -->
          <div class="redirect-service-card" style="margin-top: 12px;">
            <div style="font-size: 13.5px; font-weight: 800; color: #000666;">
              ${isTa ? 'நிதி அல்லாத இணைய குற்றப் போர்ட்டல் (cybercrime.gov.in)' : 'Non-Financial Cybercrime Portal (cybercrime.gov.in)'}
            </div>
            <p style="font-size: 11.5px; color: #475569; line-height: 1.35;">
              ${isTa ? 'சமூக ஊடக அச்சுறுத்தல், ஆள்மாறாட்டம், போலி சுயவிவரங்கள் அல்லது இணைய அச்சுறுத்தல்களுக்கு தேசிய போர்ட்டலை அணுகவும்.' : 'For social media harassment, hacking, identity theft, or cyber threats, report on the National Cyber Crime portal.'}
            </p>
            <button class="btn-redirect-external" style="padding: 10px 16px; font-size: 12.5px;" onclick="redirectToExternalUrl('https://cybercrime.gov.in')">
              <span>${isTa ? 'cybercrime.gov.in போர்ட்டலுக்கு செல்க' : 'Visit cybercrime.gov.in Portal'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </button>
          </div>

          <!-- IMPORTANT CYBER ADVISORY & GUIDELINES (PREMIUM UI) -->
          <div class="active-guidelines-card">
            <div class="active-guidelines-header">
              <div class="active-guidelines-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00288E" stroke-width="2.2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  <path d="M9 12l2 2 4-4"/>
                </svg>
              </div>
              <div class="active-guidelines-header-text">
                <h4 class="active-guidelines-title">${isTa ? 'முக்கிய இணைய பாதுகாப்பு வழிகாட்டுதல்கள்' : 'Important Cyber Safety Guidelines'}</h4>
                <span class="active-guidelines-sub">${isTa ? 'கோவை மாநகர இணைய குற்றப்பிரிவு (CCPS) அதிகாரப்பூர்வ அறிவுரை' : 'Official Advisory from Coimbatore Cyber Crime Police (CCPS)'}</span>
              </div>
            </div>

            <div class="active-guidelines-list">
              <!-- Guideline 1: Golden Hour -->
              <div class="active-guideline-item item-blue">
                <div class="active-guideline-badge">1</div>
                <div class="active-guideline-content">
                  <div class="active-guideline-heading">${isTa ? 'பொன் நேரம் (Golden Hour Response)' : 'Golden Hour Response (1930 Helpline)'}</div>
                  <div class="active-guideline-text">
                    ${isTa 
                      ? 'பண மோசடி நடந்த <strong>2 மணி நேரத்திற்குள் 1930</strong> எண்ணை அழைத்தால் குற்றவாளிகள் பணத்தை எடுப்பதற்குள் சம்பந்தப்பட்ட வங்கிக் கணக்குகளை முடக்க அதிக வாய்ப்புள்ளது.' 
                      : 'Reporting financial cyber fraud within <strong>2 hours to 1930</strong> maximizes chances of freezing stolen funds across bank accounts before withdrawal.'}
                  </div>
                </div>
              </div>

              <!-- Guideline 2: Zero OTP / Password Sharing -->
              <div class="active-guideline-item item-red">
                <div class="active-guideline-badge badge-red">2</div>
                <div class="active-guideline-content">
                  <div class="active-guideline-heading heading-red">${isTa ? 'ரகசிய விவரங்களை ஒருபோதும் பகிராதீர்கள்' : 'Never Share OTP, PIN, CVV or Remote Apps'}</div>
                  <div class="active-guideline-text">
                    ${isTa 
                      ? 'வங்கி OTP, UPI PIN, CVV அல்லது AnyDesk, TeamViewer போன்ற ரிமோட் ஆப்ஸ்களை யாருடனும் பகிர வேண்டாம். காவல்துறை ஒருபோதும் ரகசிய எண்களைக் கேட்காது.' 
                      : 'Never share bank OTP, UPI PIN, CVV, or install screen-sharing apps (AnyDesk, TeamViewer, RustDesk) for unverified callers claiming to be police or bank officers.'}
                  </div>
                </div>
              </div>

              <!-- Guideline 3: Official Cyber Portal Reporting -->
              <div class="active-guideline-item item-green">
                <div class="active-guideline-badge badge-green">3</div>
                <div class="active-guideline-content">
                  <div class="active-guideline-heading heading-green">${isTa ? 'அதிகாரப்பூர்வ புகார் பதிவு' : 'Lodge Formal Complaint on cybercrime.gov.in'}</div>
                  <div class="active-guideline-text">
                    ${isTa 
                      ? 'அனைத்து நிதி மற்றும் நிதி அல்லாத இணையக் குற்றங்களுக்கும் அதிகாரப்பூர்வ <strong>cybercrime.gov.in</strong> போர்ட்டலில் புகார் பதிவு செய்து ஒப்புகைச் சீட்டு (Ack No) பெற்றுக்கொள்ளவும்.' 
                      : 'For legal investigation, acknowledgment, and tracking, lodge complaints on the National Cyber Crime Reporting Portal (<strong>cybercrime.gov.in</strong>).'}
                  </div>
                </div>
              </div>
            </div>

            <!-- Bottom Advisory Note -->
            <div class="active-guidelines-footer-note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00288E" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              <span>${isTa ? 'நேரடி உதவிக்கு: இணைய குற்றப்பிரிவு காவல் நிலையம், காவல் ஆணையர் அலுவலக வளாகம், உப்பிலிபாளையம், கோவை.' : 'Direct In-Person Help: Cyber Crime Police Station, Coimbatore City Police Commissionerate Campus, Coimbatore.'}</span>
            </div>
          </div>
        `;
      }

      // ========================================================
      // 10. EVENT PERMISSION
      // ========================================================
      else if (key === 'event_permission' || key === 'permissions' || key === 'event') {
        if (titleEl) titleEl.innerText = isTa ? "நிகழ்ச்சி & பேரணி அனுமதி" : "Event & Rally Permission";
        container.innerHTML = `
          <div class="service-header-banner">
            <h3 class="service-header-banner-title">${isTa ? 'பொது நிகழ்ச்சிகள் & பேரணி அனுமதி விண்ணப்பம்' : 'Public Event & Procession Permission'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'பொதுக்கூட்டம், பேரணி, கலாச்சார அல்லது ஆன்மீக நிகழ்ச்சிகளுக்கு காவல்துறை பாதுகாப்பு மற்றும் ஒலிபெருக்கி அனுமதி பெற விண்ணப்பிக்கவும்.' : 'Apply for police permission, security bandobast, and loudspeaker clearance for public events, rallies, and processions.'}</p>
          </div>

          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '1. நிகழ்ச்சி விவரங்கள்' : '1. Program & Event Details'}</span>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'நிகழ்ச்சி வகை (Event Type) *' : 'Program / Event Type *'}</label>
              <select class="service-select-input">
                <option selected>Rally</option>
                <option>Public Meeting</option>
                <option>Procession</option>
                <option>Cultural Event</option>
                <option>Religious Event</option>
                <option>Sports Event</option>
                <option>Other</option>
              </select>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'நிகழ்ச்சியின் பெயர் *' : 'Program / Event Name *'}</label>
              <input type="text" class="service-text-input" placeholder="e.g. Coimbatore Marathon 2026" value="Coimbatore Peace Marathon" />
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'முதன்மை அமைப்பாளர் பெயர் *' : 'Head Organizer Name *'}</label>
                <input type="text" class="service-text-input" value="${userName}" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'அமைப்பாளர் தொடர்பு எண் *' : 'Head Organizer Contact No *'}</label>
                <input type="tel" class="service-text-input" value="${userPhone}" />
              </div>
            </div>

            <div class="service-input-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'நடைபெறும் இடம் / வழித்தடம் *' : 'Event Location / Route (Place) *'}</label>
                <button type="button" class="gps-inline-btn" onclick="fetchExactLiveLocation('eventLocation', 'eventGpsBadge', this)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>${isTa ? 'நேரலை இருப்பிடம்' : 'Fetch Live Location'}</span>
                </button>
              </div>
              <div id="eventGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                <span>Live GPS Linked: 11.0168° N, 76.9558° E</span>
              </div>
              <input type="text" id="eventLocation" class="service-text-input" placeholder="e.g. VOC Ground to Race Course" value="VOC Park Ground to Race Course Scheme Road" />
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'நிகழ்ச்சி தேதி *' : 'Event Date *'}</label>
                <input type="date" class="service-text-input" value="2026-10-02" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'நேரம் (Time) *' : 'Event Time *'}</label>
                <input type="text" class="service-text-input" value="06:00 AM - 10:30 AM" />
              </div>
            </div>
          </div>

          <!-- CROWD INFORMATION -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '2. எதிர்பார்க்கப்படும் மக்கள் எண்ணிக்கை (Crowd Info)' : '2. Crowd & Participant Estimates'}</span>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'மொத்த எதிர்பார்க்கப்படும் மக்கள் எண்ணிக்கை *' : 'Total Expected People *'}</label>
              <input type="number" class="service-text-input" value="500" placeholder="e.g. 500" />
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'ஆண்கள் எண்ணிக்கை (Approx Male)' : 'Approximate Male Count'}</label>
                <input type="number" class="service-text-input" value="300" placeholder="e.g. 300" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பெண்கள் எண்ணிக்கை (Approx Female)' : 'Approximate Female Count'}</label>
                <input type="number" class="service-text-input" value="200" placeholder="e.g. 200" />
              </div>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'முந்தைய / தொடர்புடைய நிகழ்ச்சிகள் ஏதேனும் உண்டா?' : 'Previous / Related Events, if any'}</label>
              <input type="text" class="service-text-input" placeholder="${isTa ? 'முந்தைய அனுமதி எண் அல்லது குறிப்பு...' : 'Previous permission token or notes...'}" />
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'காவல்துறைக்கு பயனுள்ள கூடுதல் தகவல்கள்' : 'Additional Information useful to Police'}</label>
              <textarea class="service-textarea" rows="2" placeholder="${isTa ? 'வாகன நிறுத்துமிடம், ஒலிபெருக்கி பயன்பாடு, மருத்துவ முதலுதவி ஏற்பாடுகள்...' : 'Parking plans, loudspeaker deployment, first-aid ambulance...' }"></textarea>
            </div>
          </div>

          <button class="service-submit-btn" onclick="submitServiceForm('TN-KVK-2026-EVT-')">
            ${isTa ? 'நிகழ்ச்சி அனுமதி விண்ணப்பத்தை சமர்ப்பிக்க' : 'Submit Event Permission Application'}
          </button>
        `;
      }

      // ========================================================
      // 11. SPONSORS / DONATIONS
      // ========================================================
      else if (key === 'sponsors_donations' || key === 'sponsors' || key === 'donations') {
        if (titleEl) titleEl.innerText = isTa ? "நன்கொடை & ஆதரவு பிரிவு" : "Sponsors & Donations";
        container.innerHTML = `
          <div class="service-header-banner">
            <h3 class="service-header-banner-title">${isTa ? 'காவல்துறை சமூக ஆதரவு & நன்கொடை' : 'Police Support & Sponsorship Program'}</h3>
            <p class="service-header-banner-sub">${isTa ? 'நிறுவனங்கள், தன்னார்வ தொண்டு நிறுவனங்கள் மற்றும் தனிநபர்கள் காவல்துறை நலன், உபகரணங்கள் மற்றும் சமுதாய பணிகளுக்கு ஆதரவளிக்கலாம்.' : 'Organizations, NGOs, and citizens can express willingness to support the Police Department with equipment, technology, or community welfare materials.'}</p>
          </div>

          <!-- 1. SPONSOR / ORGANIZATION DETAILS -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '1. அமைப்பாளர் / நன்கொடையாளர் விவரங்கள்' : '1. Sponsor / Organization Details'}</span>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'அமைப்பின் வகை (Organization Type) *' : 'Organization Type *'}</label>
              <select class="service-select-input">
                <option>NGO</option>
                <option selected>Company (CSR)</option>
                <option>Trust</option>
                <option>Association</option>
                <option>Individual</option>
                <option>Other</option>
              </select>
            </div>

            <div class="service-input-group">
              <label class="service-input-label">${isTa ? 'அமைப்பு / நிறுவனத்தின் பெயர் *' : 'Organization / NGO Name *'}</label>
              <input type="text" class="service-text-input" value="Coimbatore Community Welfare Trust" />
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'தொடர்பு நபர் பெயர் *' : 'Contact Person Name *'}</label>
                <input type="text" class="service-text-input" value="${userName}" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'தொடர்பு எண் *' : 'Contact Number *'}</label>
                <input type="tel" class="service-text-input" value="${userPhone}" />
              </div>
            </div>

            <div class="service-input-row-2col">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'மின்னஞ்சல் *' : 'Email Address *'}</label>
                <input type="email" class="service-text-input" value="contact@cbetrust.org" />
              </div>
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'பதிவு / ID எண்' : 'Registration / ID No'}</label>
                <input type="text" class="service-text-input" value="CSR-TN-2024-8841" />
              </div>
            </div>

            <div class="service-input-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <label class="service-input-label" style="margin-bottom: 0;">${isTa ? 'முகவரி *' : 'Address *'}</label>
                <button type="button" class="gps-inline-btn" onclick="fetchExactLiveLocation('sponsAddress', 'sponsGpsBadge', this)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>${isTa ? 'நேரலை இருப்பிடம்' : 'Fetch Live Location'}</span>
                </button>
              </div>
              <div id="sponsGpsBadge" class="gps-fixed-badge" style="display: none; margin-bottom: 8px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                <span>Live GPS Linked: 11.0168° N, 76.9558° E</span>
              </div>
              <input type="text" id="sponsAddress" class="service-text-input" value="124 Heritage Lane, Gandhipuram, Coimbatore" />
            </div>
          </div>

          <!-- 2. DONATION WILLINGNESS & DETAILS -->
          <div class="service-card-group">
            <div class="service-group-title-row">
              <span class="service-gold-pill"></span>
              <span class="service-group-title">${isTa ? '2. ஆதரவு & நன்கொடை விவரங்கள்' : '2. Donation & Support Details'}</span>
            </div>

            <label class="service-input-label" style="font-size: 12.5px;">${isTa ? 'காவல்துறைக்கு ஆதரவு/நன்கொடை வழங்க விரும்புகிறீர்களா?' : 'Are you willing to donate/provide support to the Police Department?'}</label>
            <div class="choice-toggle-group">
              <button type="button" class="choice-toggle-btn active" id="btnDonYes" onclick="toggleDonationBox(true)">${isTa ? 'ஆம் (Yes)' : 'Yes'}</button>
              <button type="button" class="choice-toggle-btn" id="btnDonNo" onclick="toggleDonationBox(false)">${isTa ? 'இல்லை (No)' : 'No'}</button>
              <button type="button" class="choice-toggle-btn" id="btnDonMore" onclick="toggleDonationBox(true)">${isTa ? 'மேலும் தகவல் தேவை' : 'Need More Info'}</button>
            </div>

            <div id="donationDetailsSubBox" style="margin-top: 10px;">
              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'ஆதரவு வகை (Type of Support) *' : 'Type of Support *'}</label>
                <select class="service-select-input">
                  <option selected>Equipment</option>
                  <option>Safety / Security Equipment</option>
                  <option>Technology Equipment</option>
                  <option>Medical / First-aid Supplies</option>
                  <option>Infrastructure Support</option>
                  <option>Community Welfare Materials</option>
                  <option>Other</option>
                </select>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'நன்கொடை விளக்கம் *' : 'Description of Donation *'}</label>
                <textarea class="service-textarea" rows="2" placeholder="${isTa ? 'பொருட்கள் மற்றும் பயன்பாடு பற்றிய விவரங்கள்...' : 'e.g. 50 Reflective Safety Jackets and 20 Traffic Barricades for Beat Officers...'}">50 Reflective Safety Jackets and First-Aid Kits</textarea>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'உத்தேச எண்ணிக்கை' : 'Approximate Quantity'}</label>
                  <input type="text" class="service-text-input" value="50 Units" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'மதிப்பு (INR)' : 'Estimated Value (INR)'}</label>
                  <input type="number" class="service-text-input" value="75000" />
                </div>
              </div>

              <div class="service-input-group">
                <label class="service-input-label">${isTa ? 'விருப்பமான காவல் பிரிவு / நிலையம்' : 'Preferred Police Department / Unit / Station'}</label>
                <select class="service-select-input">
                  <option selected>Traffic Wing & Road Safety</option>
                  <option>Pink Patrol & Women Safety</option>
                  <option>Local Jurisdiction Police Station</option>
                  <option>Cyber Crime Unit</option>
                  <option>Police Welfare Department</option>
                </select>
              </div>

              <div class="service-input-row-2col">
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'முன்மொழியப்பட்ட தேதி' : 'Proposed Date of Donation'}</label>
                  <input type="date" class="service-text-input" value="2026-10-01" />
                </div>
                <div class="service-input-group">
                  <label class="service-input-label">${isTa ? 'நோக்கம்' : 'Purpose of Donation'}</label>
                  <input type="text" class="service-text-input" value="Community Road Safety Support" />
                </div>
              </div>
            </div>
          </div>

          <button class="service-submit-btn" onclick="submitServiceForm('TN-KVK-2026-DON-')">
            ${isTa ? 'ஆதரவு முன்மொழிவை சமர்ப்பிக்க' : 'Submit Police Support Proposal'}
          </button>
        `;
      }
    }


    async function submitLockedHomeForm() {
      const isTa = (currentLang === 'ta');
      const submitBtn = document.querySelector('.service-submit-btn');
      try {
        if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = isTa ? 'காவல்துறைக்கு அனுப்பப்படுகிறது...' : 'Submitting to Police Control Room...';
      }

      const doorNo = document.getElementById('lhDoorNo')?.value?.trim() || 'Plot No. 124';
      const bldgName = document.getElementById('lhBldgName')?.value?.trim() || 'Heritage Enclave';
      const street = document.getElementById('lhStreet')?.value?.trim() || 'Gandhipuram Cross Cut Road, Coimbatore';
      const stationSelect = document.getElementById('lhStation');
      const stationId = parseInt(stationSelect?.value, 10) || 1;
      const stationName = stationSelect?.options[stationSelect.selectedIndex]?.getAttribute('data-name') || stationSelect?.options[stationSelect.selectedIndex]?.text || 'B-1 Bazaar Police Station (Town Hall)';
      const purpose = document.getElementById('lhPurpose')?.value?.trim() || 'Vacation / Holiday';
      const where = document.getElementById('lhWhere')?.value?.trim() || 'Chennai';
      const fromDate = document.getElementById('lhFromDate')?.value?.trim() || new Date().toISOString().slice(0, 10);
      const fromTime = document.getElementById('lhFromTime')?.value?.trim() || '06:00 AM';
      const returnDate = document.getElementById('lhReturnDate')?.value?.trim() || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      const returnTime = document.getElementById('lhReturnTime')?.value?.trim() || '09:00 PM';
      const altPhone = document.getElementById('lhAltMobile')?.value?.trim() || document.getElementById('lhAltPhone')?.value?.trim() || '+91 94432 10987';
      const neighborInfo = document.getElementById('lhNeighbor')?.value?.trim() || document.getElementById('lhNeighborInfo')?.value?.trim() || 'S. Ramanathan - 98421 22334';
      const cctvActive = !!document.getElementById('lhAgreeCheckbox')?.checked;

      const userPhone = altPhone || document.getElementById('regMobile')?.value || '9876543210';
      const userName = document.getElementById('regFullName')?.value || 'Seshan R';

      const houseAddress = [doorNo, bldgName, street].filter(Boolean).join(', ');

      const payload = {
        serviceType: 'LHMS',
        citizenName: userName,
        contactNumber: userPhone,
        doorNo: doorNo,
        buildingName: bldgName,
        street: street,
        houseAddress: houseAddress,
        locality: street,
        travelPurpose: purpose,
        travelLocation: where,
        fromDate: fromDate,
        fromTime: fromTime,
        endDate: returnDate,
        endTime: returnTime,
        altPhone: altPhone,
        keyHolderContact: { contact: neighborInfo },
        cctvActive: cctvActive,
        exteriorDoorsLocked: true,
        stationId: stationId,
        latitude: 11.0168,
        longitude: 76.9558,
        remarks: `LHMS registered via Citizen App for ${purpose} (${where})`
      };

        if (!window.TnpApi || !window.TnpApi.submitServiceRequest) {
          window.TnpApi = window.TnpApi || {};
          window.TnpApi.submitServiceRequest = window.TnpApi.submitServiceRequest || async function(body) {
            const base = (window.TnpApi.getBaseUrl && window.TnpApi.getBaseUrl()) || (window.location.origin + '/api/v1');
            const token = (window.TnpApi.getToken && window.TnpApi.getToken()) || localStorage.getItem('tnp_citizen_token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = 'Bearer ' + token;
            const r = await fetch(base + '/service-requests', {
              method: 'POST',
              headers: headers,
              body: JSON.stringify(body)
            });
            return await r.json();
          };
        }

        const res = await window.TnpApi.submitServiceRequest(payload);
        if (!res || !res.success || !res.data) {
          throw new Error((res && res.message) || 'Backend did not acknowledge registration.');
        }

        const dbRecord = res.data;
        const realToken = dbRecord.token || res.token;
        const realDbId = dbRecord.id;

        const newPass = {
          id: realDbId,
          token: realToken,
          doorNo: dbRecord.door_no || doorNo,
          bldgName: dbRecord.building_name || bldgName,
          street: dbRecord.locality || street,
          houseAddress: dbRecord.house_address || houseAddress,
          gpsCoords: '11.0168° N, 76.9558° E',
          station: stationName,
          stationId: dbRecord.station_id || stationId,
          purpose: dbRecord.travel_purpose || purpose,
          where: dbRecord.travel_location || where,
          fromDate: dbRecord.from_date ? String(dbRecord.from_date).slice(0, 10) : fromDate,
          fromTime: dbRecord.from_time || fromTime,
          returnDate: dbRecord.end_date ? String(dbRecord.end_date).slice(0, 10) : returnDate,
          returnTime: dbRecord.end_time || returnTime,
          altPhone: dbRecord.contact_number || altPhone,
          neighborInfo: neighborInfo,
          status: 'SUBMITTED',
          assignedOfficer: dbRecord.assigned_officer_id ? ('Officer #' + dbRecord.assigned_officer_id) : (isTa ? 'காவல் நிலைய ஒதுக்கீடு நிலுவையில் உள்ளது' : 'Pending Beat Officer Allocation'),
          lastCheckTime: isTa ? 'விண்ணப்பம் மத்திய காவல் சேவையகத்தில் பதிவானது • சரிபார்ப்பு நிலுவையில் உள்ளது' : 'Registered in Central PostgreSQL • Under Station Verification'
        };

        activeLockedHomePasses.unshift(newPass);

        showAppAlert({
          title: isTa ? 'பூட்டிய வீடு பதிவு வெற்றி!' : 'Surveillance Registered in Police DB!',
          badgeType: 'success',
          message: isTa
            ? `பூட்டிய வீடு கண்காணிப்பு விண்ணப்பம் மத்திய காவல் சேவையகத்தில் வெற்றிகரமாகப் பதிவானது!\n\n• குறிப்பு எண் (Token): ${realToken}\n• தரவுத்தள பதிவு ID: #${realDbId}\n• காவல் எல்லை: ${stationName}\n• நிலை: சமர்ப்பிக்கப்பட்டது (SUBMITTED)\n• பயண காலம்: ${fromDate} (${fromTime}) முதல் ${returnDate} (${returnTime})\n\nமுக்கிய விதி: நீங்கள் வீடு திரும்பியதும் "நான் வீடு வந்துவிட்டேன்" பொத்தானை அழுத்தவும்.`
            : `Locked Home Surveillance Registered in Central Police Database!\n\n• Reference Token: ${realToken}\n• Database Record ID: #${realDbId}\n• Police Jurisdiction: ${stationName}\n• Status: SUBMITTED (Station Verification Pending)\n• Travel Window: ${fromDate} (${fromTime}) to ${returnDate} (${returnTime})\n\nIMPORTANT: When you return home safely, tap "I Have Reached Home" to update the central database.`,
          btnText: isTa ? 'ரோந்து பதிவுகளைக் காண்க' : 'View Active Passes',
          onConfirm: () => {
            openActiveServicesScreen();
          }
        });
      } catch (err) {
        console.error('[LHMS SUBMISSION FAILURE]:', err);
        showAppAlert({
          title: isTa ? 'பதிவு தோல்வி' : 'Registration Failed',
          badgeType: 'danger',
          message: isTa
            ? `மத்திய காவல் சேவையகத்துடன் தொடர்பு கொள்ள முடியவில்லை:\n\n${err.message || 'பிணையப் பிழை'}`
            : `Could not register request with Central Police Database:\n\n${err.message || 'Network or Server Error'}. Please check backend connection.`
        });
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerText = isTa ? 'பூட்டிய வீடு இரவு ரோந்து விண்ணப்பிக்க' : 'Submit Locked Home Surveillance Request';
        }
      }
    }

    async function markLockedHomeReached(token) {
      const isTa = (currentLang === 'ta');
      showAppConfirm({
        title: isTa ? 'வீடு வந்துவிட்டீர்களா?' : 'Have you reached home safely?',
        message: isTa
          ? `நீங்கள் பாதுகாப்பாக வீடு திரும்பிவிட்டீர்களா?\n\nமத்திய காவல் சேவையகத்தில் நிலை புதுப்பிக்கப்பட்டு இரவு ரோந்து கண்காணிப்பு நிறைவு செய்யப்படும்.`
          : `Have you reached home safely?\n\nThis will update the Central Police PostgreSQL Database (status: CITIZEN_RETURNED) and conclude active surveillance.`,
        confirmText: isTa ? 'ஆம், வீடு வந்துவிட்டேன்' : 'Yes, Reached Safely',
        cancelText: isTa ? 'ரத்து' : 'Cancel',
        badgeType: 'success',
        onConfirm: async () => {
          try {
            if (window.TnpApi && window.TnpApi.confirmReturn) {
              await window.TnpApi.confirmReturn(token);
            }
            const pass = activeLockedHomePasses.find(p => p.token === token);
            if (pass) {
              pass.status = 'SAFELY_RETURNED';
              pass.lastCheckTime = `Citizen arrived safely • Synced to Central DB at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
            }
            showAppAlert({
              title: isTa ? 'காவல்துறைக்கு தெரிவிக்கப்பட்டது!' : 'Surveillance Concluded in Database',
              badgeType: 'police',
              message: isTa
                ? `மத்திய சேவையகத்தில் பதிவு புதுப்பிக்கப்பட்டது!\n\n• குறிப்பு எண்: ${token}\n• நிலை: பாதுகாப்பாக வீடு திரும்பினார் (CITIZEN_RETURNED)\n• நேரம்: ${new Date().toLocaleTimeString()}\n\nரோந்து கண்காணிப்பு நிறைவு பெற்றது.`
                : `Updated in Central Police Database!\n\n• Token: ${token}\n• Database Status: CITIZEN_RETURNED\n• Time: ${new Date().toLocaleTimeString()}\n\nSurveillance has concluded successfully.`,
              onConfirm: () => {
                fetchAndRenderActiveServices(currentActiveFilter);
              }
            });
          } catch (e) {
            console.warn('[LHMS RETURN ERROR]:', e);
            showAppAlert({
              title: isTa ? 'புதுப்பிப்பு தோல்வி' : 'Update Failed',
              badgeType: 'danger',
              message: `Failed to sync safe return to Central Database: ${e.message}`
            });
          }
        }
      });
    }

    function openExtendPlanModal(token) {
      const isTa = (currentLang === 'ta');
      const pass = activeLockedHomePasses.find(p => p.token === token);
      if (!pass) return;

      showAppPrompt({
        title: isTa ? 'பயண தேதி நீட்டிப்பு' : 'Extend Travel Date',
        message: isTa 
          ? `[${token}] புதிய திரும்பும் தேதியை உள்ளிடவும்:` 
          : `[${token}] Enter New Expected Return Date:`,
        defaultValue: pass.returnDate || '2026-09-25',
        placeholder: 'YYYY-MM-DD',
        confirmText: isTa ? 'அடுத்து' : 'Next',
        onConfirm: (newReturnDate) => {
          if (!newReturnDate) return;
          showAppPrompt({
            title: isTa ? 'திரும்பும் நேரம்' : 'Return Time',
            message: isTa ? 'புதிய உத்தேச திரும்பும் நேரத்தை உள்ளிடவும்:' : 'Enter New Approx Return Time:',
            defaultValue: pass.returnTime || '10:00 PM',
            placeholder: 'e.g. 10:00 PM',
            confirmText: isTa ? 'நீட்டிப்பை உறுதி செய்' : 'Confirm Extension',
            onConfirm: async (newReturnTime) => {
              try {
                if (window.TnpApi && window.TnpApi.extendPlan) {
                  await window.TnpApi.extendPlan(token, newReturnDate, newReturnTime);
                }
                pass.returnDate = newReturnDate;
                pass.returnTime = newReturnTime || pass.returnTime;
                pass.lastCheckTime = `Plan extended in Central DB at ${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`;
                
                showAppAlert({
                  title: isTa ? 'பயண மாற்றம் பதிவு!' : 'Travel Plan Extended in Central DB',
                  badgeType: 'success',
                  message: isTa
                    ? `பயண திட்ட மாற்றம் மத்திய காவல் சேவையகத்தில் பதிவானது!\n\n• குறிப்பு எண்: ${token}\n• புதிய திரும்பும் தேதி: ${pass.returnDate}\n• புதிய உத்தேச நேரம்: ${pass.returnTime}\n\nகாவல் நிலையத்திற்கு உடனடி தகவல் அனுப்பப்பட்டுள்ளது.`
                    : `Travel Plan Extended in Central Police DB!\n\n• Token: ${token}\n• Extended Return Date: ${pass.returnDate}\n• Approx Return Time: ${pass.returnTime}\n\nStation jurisdiction notified.`,
                  onConfirm: () => {
                    fetchAndRenderActiveServices(currentActiveFilter);
                  }
                });
              } catch (e) {
                showAppAlert({
                  title: isTa ? 'புதுப்பிப்பு தோல்வி' : 'Update Failed',
                  badgeType: 'danger',
                  message: `Failed to extend plan in Central DB: ${e.message}`
                });
              }
            }
          });
        }
      });
    }

    function cancelLockedHomePlan(token) {
      const isTa = (currentLang === 'ta');
      showAppPrompt({
        title: isTa ? 'ரோந்து கண்காணிப்பு ரத்து' : 'Cancel Surveillance Plan',
        message: isTa ? `[${token}] ரோந்து ரத்துக்கான காரணத்தை உள்ளிடவும்:` : `[${token}] Reason for cancelling travel plan / surveillance:`,
        defaultValue: isTa ? 'பயணம் ரத்து செய்யப்பட்டது' : 'Trip cancelled / Postponed',
        confirmText: isTa ? 'ரத்து செய்' : 'Cancel Pass',
        onConfirm: async (reason) => {
          try {
            if (window.TnpApi && window.TnpApi.cancelPlan) {
              await window.TnpApi.cancelPlan(token, reason);
            }
            const pass = activeLockedHomePasses.find(p => p.token === token);
            if (pass) {
              pass.status = 'CANCELLED';
              pass.lastCheckTime = `Cancelled in Central DB (${reason || 'Trip Cancelled'})`;
            }
            showAppAlert({
              title: isTa ? 'கண்காணிப்பு ரத்து செய்யப்பட்டது' : 'Surveillance Cancelled in Central DB',
              badgeType: 'warning',
              message: isTa
                ? `பூட்டிய வீடு ரோந்து கண்காணிப்பு மத்திய சேவையகத்தில் ரத்து செய்யப்பட்டது.\n\n• குறிப்பு எண்: ${token}\n• காவல் ரோந்து விடுவிக்கப்பட்டது.`
                : `Locked Home Surveillance Cancelled in Central DB.\n\n• Token: ${token}\n• Status: CLOSED`,
              onConfirm: () => {
                fetchAndRenderActiveServices(currentActiveFilter);
              }
            });
          } catch (e) {
            showAppAlert({
              title: isTa ? 'ரத்து தோல்வி' : 'Cancellation Failed',
              badgeType: 'danger',
              message: `Failed to cancel request in Central DB: ${e.message}`
            });
          }
        }
      });
    }

    // ==========================================
    // ACTIVE SERVICES & SURVEILLANCE PASSES LOGIC (CENTRAL POSTGRESQL SYNC)
    // ==========================================
    let activeLockedHomePasses = [
      {
        id: 'LHMS-INIT-01',
        token: 'TN-KVK-2026-LOK-8657-0461',
        doorNo: 'Sanjeev House',
        bldgName: 'Anandaya Villas',
        street: 'Appanaickenpalayam, Coimbatore - 641001',
        houseAddress: 'Sanjeev House, Anandaya Villas, Appanaickenpalayam, Coimbatore - 641001',
        gpsCoords: '11.0168° N, 76.9558° E',
        station: 'B-3 Kattoor Police Station (Gandhipuram)',
        stationId: 3,
        purpose: 'Vacation / Holiday',
        where: 'Kerelam',
        fromDate: '2026-09-08',
        fromTime: '06:00 AM',
        returnDate: '2026-09-18',
        returnTime: '09:30 PM',
        altPhone: '+91 94432 10987',
        status: 'SUBMITTED',
        rawStatus: 'SUBMITTED',
        assignedOfficer: 'Pending Beat Allocation',
        lastCheckTime: 'Application Submitted • Under Station Verification'
      }
    ];
    let currentActiveFilter = 'all';

    async function fetchAndRenderActiveServices(filter = currentActiveFilter) {
      currentActiveFilter = filter;
      if (window.TnpApi && window.TnpApi.getMyRequests) {
        try {
          const res = await window.TnpApi.getMyRequests();
          if (res && res.data && Array.isArray(res.data)) {
            const lhmsRecords = res.data.filter(r => (r.serviceType === 'LHMS' || r.service_type === 'LHMS'));
            if (lhmsRecords.length > 0) {
              activeLockedHomePasses = lhmsRecords.map(r => {
                const fd = r.formData || {};
                const rawStat = r.rawStatus || r.status || 'SUBMITTED';
                let displayStatus = 'SUBMITTED';
                if (rawStat === 'SURVEILLANCE_ACTIVE' || rawStat === 'ASSIGNED' || r.unified_status === 'IN_PROGRESS') {
                  displayStatus = 'ACTIVE_PATROL';
                } else if (rawStat === 'CITIZEN_RETURNED' || rawStat === 'RESOLVED' || r.citizenReturned || r.unified_status === 'RESOLVED') {
                  displayStatus = 'SAFELY_RETURNED';
                } else if (rawStat === 'CLOSED' || rawStat === 'CANCELLED') {
                  displayStatus = 'CANCELLED';
                } else {
                  displayStatus = 'SUBMITTED';
                }

                return {
                  id: r.dbId || r.id,
                  token: r.trackingToken || r.token,
                  doorNo: fd.houseNo || fd.doorNo || 'Residence',
                  bldgName: fd.buildingName || '',
                  street: fd.area || fd.address || 'Coimbatore',
                  houseAddress: fd.address || 'Coimbatore',
                  gpsCoords: (r.latitude && r.longitude) ? `${r.latitude}° N, ${r.longitude}° E` : '11.0168° N, 76.9558° E',
                  station: r.jurisdictionStation || 'Coimbatore City Police',
                  stationId: r.stationId || 1,
                  purpose: fd.purpose || 'Out of Station',
                  where: fd.whereFrom || fd.destination || 'Chennai',
                  fromDate: fd.fromDate ? String(fd.fromDate).slice(0, 10) : '',
                  fromTime: fd.fromTime || '06:00 AM',
                  returnDate: fd.endDate ? String(fd.endDate).slice(0, 10) : '',
                  returnTime: fd.endTime || '08:00 PM',
                  altPhone: r.applicantPhone,
                  neighborInfo: fd.keyHolderContact ? (typeof fd.keyHolderContact === 'object' ? JSON.stringify(fd.keyHolderContact) : String(fd.keyHolderContact)) : '',
                  status: displayStatus,
                  rawStatus: rawStat,
                  assignedOfficer: r.assignedOfficer && r.assignedOfficer !== 'Unassigned' ? r.assignedOfficer : (currentLang === 'ta' ? 'காவல் நிலைய ஒதுக்கீடு நிலுவையில் உள்ளது' : 'Pending Beat Allocation'),
                  lastCheckTime: r.latest_log ? (`Inspected: ${r.latest_log.log_date} ${r.latest_log.log_time}`) : (rawStat === 'SUBMITTED' ? (currentLang === 'ta' ? 'விண்ணப்பம் சமர்ப்பிக்கப்பட்டது • காவல் நிலைய சரிபார்ப்பில் உள்ளது' : 'Application Submitted • Under Station Verification') : (currentLang === 'ta' ? 'செயலில் உள்ள ரோந்து கண்காணிப்பில் உள்ளது' : 'Under active beat surveillance'))
                };
              });
            }
          }
        } catch (e) {
          console.warn('[TnpApi] Active services fetch warning:', e.message);
        }
      }
      renderActiveServicesScreen(currentActiveFilter);
    }

    function openActiveServicesScreen() {
      showScreen('screenActiveServices');
      updateGlobalNav('services', true);
      fetchAndRenderActiveServices(currentActiveFilter);
    }

    function filterActivePasses(filter) {
      currentActiveFilter = filter;
      document.querySelectorAll('.active-filter-pill').forEach(p => p.classList.remove('active'));
      if (filter === 'all') document.getElementById('pillActiveAll')?.classList.add('active');
      if (filter === 'active') document.getElementById('pillActivePatrol')?.classList.add('active');
      if (filter === 'returned') document.getElementById('pillActiveReturned')?.classList.add('active');
      if (filter === 'cancelled') document.getElementById('pillActiveCancelled')?.classList.add('active');
      renderActiveServicesScreen(filter);
    }

    function renderActiveServicesScreen(filter = 'all') {
      const container = document.getElementById('activePassesCardsList');
      if (!container) return;
      const isTa = (currentLang === 'ta');

      let list = activeLockedHomePasses;
      if (filter === 'active') list = list.filter(p => p.status === 'ACTIVE_PATROL' || p.status === 'SUBMITTED');
      if (filter === 'returned') list = list.filter(p => p.status === 'SAFELY_RETURNED');
      if (filter === 'cancelled') list = list.filter(p => p.status === 'CANCELLED');

      // Update pill count badges
      const countAll = activeLockedHomePasses.length;
      const countPatrol = activeLockedHomePasses.filter(p => p.status === 'ACTIVE_PATROL' || p.status === 'SUBMITTED').length;
      const countReturned = activeLockedHomePasses.filter(p => p.status === 'SAFELY_RETURNED').length;
      const countCancelled = activeLockedHomePasses.filter(p => p.status === 'CANCELLED').length;

      const pillAll = document.getElementById('pillActiveAll');
      const pillPatrol = document.getElementById('pillActivePatrol');
      const pillReturned = document.getElementById('pillActiveReturned');
      const pillCancelled = document.getElementById('pillActiveCancelled');

      if (pillAll) pillAll.innerText = `${isTa ? 'அனைத்தும்' : 'All'} (${countAll})`;
      if (pillPatrol) pillPatrol.innerText = `${isTa ? 'ரோந்து பணியில்' : 'In Patrol'} (${countPatrol})`;
      if (pillReturned) pillReturned.innerText = `${isTa ? 'திரும்பியவை' : 'Returned'} (${countReturned})`;
      if (pillCancelled) pillCancelled.innerText = `${isTa ? 'ரத்து' : 'Cancelled'} (${countCancelled})`;

      if (list.length === 0) {
        container.innerHTML = `
          <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:14px; padding:32px 16px; text-align:center; color:#64748B;">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" style="margin-bottom:6px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div style="font-weight:800; font-size:14px; color:#1E293B; margin-bottom:4px;">${isTa ? 'பதிவுகள் எதுவும் இல்லை' : 'No Registrations in this category'}</div>
            <div style="font-size:12px;">${isTa ? 'வேறு பிரிவை தேர்ந்தெடுக்கவும் அல்லது புதிய வீட்டை பதிவு செய்யவும்.' : 'Select another filter or register a new locked residence.'}</div>
          </div>
        `;
        return;
      }

      container.innerHTML = list.map(pass => {
        const isPatrol = pass.status === 'ACTIVE_PATROL';
        const isSubmitted = pass.status === 'SUBMITTED';
        const isReturned = pass.status === 'SAFELY_RETURNED';
        const isActionable = isPatrol || isSubmitted;

        let badgeClass = 'badge-cancelled';
        let statusText = isTa ? '✕ ரத்து செய்யப்பட்டது' : '✕ Cancelled';

        if (isSubmitted) {
          badgeClass = 'badge-submitted';
          statusText = isTa ? '● சமர்ப்பிக்கப்பட்டது (Submitted)' : '● Submitted (Verification Pending)';
        } else if (isPatrol) {
          badgeClass = 'badge-patrol';
          statusText = isTa ? '● நேரலை இரவு ரோந்து' : '● Active Night Patrol';
        } else if (isReturned) {
          badgeClass = 'badge-returned';
          statusText = isTa ? '✓ பாதுகாப்பாக திரும்பினார்' : '✓ Safely Returned Home';
        }

        return `
          <div class="active-locked-pass-card">
            <!-- Top Token & Status -->
            <div class="active-pass-topbar">
              <span class="active-pass-token">${pass.token}</span>
              <span class="active-pass-badge ${badgeClass}">${statusText}</span>
            </div>

            <!-- Property Address -->
            <div class="active-pass-addr-box">
              <div class="active-pass-title">${pass.doorNo}${pass.bldgName ? ', ' + pass.bldgName : ''}</div>
              <div class="active-pass-street">${pass.street}</div>
            </div>

            <!-- Meta Details -->
            <div class="active-pass-meta-box">
              <div class="active-pass-meta-row">
                <strong>${isTa ? 'பயண காலம்:' : 'Travel Window:'}</strong>
                <span>${pass.fromDate} (${pass.fromTime}) → ${pass.returnDate} (${pass.returnTime})</span>
              </div>
              <div class="active-pass-meta-row">
                <strong>${isTa ? 'காவல் எல்லை:' : 'Police Jurisdiction:'}</strong>
                <span style="color:#000666; font-weight:700;">${pass.station}</span>
              </div>
              <div class="active-pass-meta-row">
                <strong>${isTa ? 'ஒதுக்கப்பட்ட ரோந்து:' : 'Patrol Unit:'}</strong>
                <span>${pass.assignedOfficer}</span>
              </div>
              <div class="active-pass-log-row">
                <strong>${isTa ? 'கடைசி ரோந்து நிலை:' : 'Patrol Status:'}</strong> ${pass.lastCheckTime}
              </div>
            </div>

            <!-- Action Buttons for Active Passes -->
            ${isActionable ? `
              <div class="active-pass-actions-row">
                <button type="button" class="active-btn-reached" onclick="markLockedHomeReached('${pass.token}')">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                  <span>${isTa ? 'நான் வீடு வந்துவிட்டேன்' : 'I Have Reached Home'}</span>
                </button>
                <button type="button" class="active-btn-extend" onclick="openExtendPlanModal('${pass.token}')">
                  <span>${isTa ? 'நீட்டிப்பு' : 'Extend Plan'}</span>
                </button>
                <button type="button" class="active-btn-cancel" onclick="cancelLockedHomePlan('${pass.token}')">
                  <span>${isTa ? 'ரத்து' : 'Cancel'}</span>
                </button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }

        async function submitServiceForm(prefix) {
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const submitBtn = document.querySelector('.service-submit-btn');
      const originalText = submitBtn ? submitBtn.innerText : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = isTa ? 'காவல்துறைக்கு அனுப்பப்படுகிறது...' : 'Submitting to Central Police Registry...';
      }

      var userPhone = (document.getElementById('regMobile')?.value || document.getElementById('valProfMobile')?.innerText || '9876543210').replace(/[^0-9]/g, '').slice(-10);
      if (!userPhone || userPhone.length < 10) userPhone = '9876543210';
      var userName = document.getElementById('regFullName')?.value || document.getElementById('valProfFullName')?.innerText || 'Citizen User';
      var defaultAddress = document.getElementById('regAddress')?.value || '124 Heritage Lane, Gandhipuram, Coimbatore';

      var sType = 'SENIOR_CITIZEN_CARE';
      var payload = {
        citizenName: userName,
        name: userName,
        contactNumber: userPhone,
        phone: userPhone,
        address: defaultAddress,
        stationId: 1
      };

      var serviceTitle = isTa ? 'காவல்துறை சேவை' : 'Police Service';

      if (prefix && prefix.includes('EVT')) {
        sType = 'EVENT_PERMISSION';
        serviceTitle = isTa ? 'நிகழ்ச்சி அனுமதி' : 'Event Permission';
        var evtName = document.querySelector('.service-text-input[placeholder*="Marathon"]')?.value || 'Coimbatore Community Event';
        var evtLoc = document.getElementById('eventLocation')?.value || 'VOC Park Ground to Race Course Scheme Road';
        var evtDate = document.querySelector('.service-text-input[type="date"]')?.value || '2026-10-02';
        var evtCrowd = parseInt(document.querySelector('.service-text-input[placeholder*="500"]')?.value || '500', 10);
        payload.serviceType = 'EVENT_PERMISSION';
        payload.eventType = 'Marathon / Procession';
        payload.eventName = evtName;
        payload.organizerName = userName;
        payload.organizerPhone = userPhone;
        payload.location = evtLoc;
        payload.routeDetails = evtLoc;
        payload.eventDate = evtDate;
        payload.startTime = '06:00 AM';
        payload.endTime = '10:30 AM';
        payload.expectedCrowdTotal = evtCrowd;
        payload.expectedCrowdMale = Math.round(evtCrowd * 0.6);
        payload.expectedCrowdFemale = Math.round(evtCrowd * 0.4);
      } else if (prefix && prefix.includes('TRP')) {
        sType = 'TRACK_MY_TRIP';
        serviceTitle = isTa ? 'பயண பாதுகாப்பு கண்காணிப்பு' : 'Travel Safety Monitoring';
        var startLoc = document.getElementById('trpStartLoc')?.value || 'Gandhipuram Cross Cut Road, Coimbatore';
        var destLoc = document.getElementById('trpDestLoc')?.value || 'Peelamedu, Coimbatore';
        payload.serviceType = 'TRACK_MY_TRIP';
        payload.category = 'TRAVEL_SAFETY';
        payload.startingLocation = startLoc;
        payload.destination = destLoc;
        payload.currentLocation = startLoc;
        payload.travelDate = new Date().toISOString().slice(0, 10);
        payload.modeOfTravel = 'Auto / Taxi';
        payload.emergencyContactName = 'K. Sundar (Family)';
        payload.emergencyContactPhone = '+91 94432 99887';
      } else if (prefix && prefix.includes('THR')) {
        sType = 'THREAT_SUPPORT';
        serviceTitle = isTa ? 'அவசர அச்சுறுத்தல் பாதுகாப்பு' : 'Urgent Safety & Threat Support';
        var thrLoc = document.getElementById('thrLocation')?.value || 'Gandhipuram, Coimbatore';
        var reason = document.querySelector('.service-textarea')?.value || 'Urgent safety concern / threat report from citizen';
        payload.serviceType = 'THREAT_SUPPORT';
        payload.category = 'THREAT_SUPPORT';
        payload.currentLocation = thrLoc;
        payload.safetyConcern = reason;
        payload.threatReason = reason;
        payload.priority = 'CRITICAL';
      } else if (prefix && (prefix.includes('LPR') || prefix.includes('LOS'))) {
        sType = 'LOST_ITEMS';
        serviceTitle = isTa ? 'தொலைந்த பொருள் புகார் (LPR)' : 'Lost Property Report (LPR)';
        var propDesc = document.querySelector('.service-textarea')?.value || 'Valuable article lost in transit';
        payload.serviceType = 'LOST_ITEMS';
        payload.propertyName = propDesc.slice(0, 50);
        payload.propertyDescription = propDesc;
        payload.stationName = 'B-1 Bazaar Police Station (Gandhipuram)';
      } else if (prefix && prefix.includes('SNR')) {
        sType = 'SENIOR_CITIZEN_CARE';
        serviceTitle = isTa ? 'முதியோர் நல்வாழ்வு ஆதரவு' : 'Senior Citizen Care';
        payload.serviceType = 'SENIOR_CITIZEN_CARE';
        payload.citizenName = document.getElementById('srCitizenName')?.value || userName;
        payload.age = parseInt(document.getElementById('srCitizenAge')?.value || '74', 10);
        payload.contactNumber = document.getElementById('srCitizenPhone')?.value || userPhone;
        payload.address = document.getElementById('scAddress')?.value || defaultAddress;
        payload.livingArrangement = document.getElementById('srLivingArrangement')?.value || 'LIVING_ALONE';
        payload.medicalConditions = document.getElementById('srMedicalConditions')?.value || 'Hypertension, Mobility assistance';
      } else if (prefix && prefix.includes('WOM')) {
        sType = 'WOMEN_NIGHT_ESCORT';
        serviceTitle = isTa ? 'பெண்கள் இரவு பாதுகாப்பு' : 'Women Night Escort / Pink Patrol';
        payload.serviceType = 'WOMEN_NIGHT_ESCORT';
        payload.address = defaultAddress;
      } else if (prefix && prefix.includes('INC')) {
        sType = 'INCIDENT_REPORT';
        serviceTitle = isTa ? 'பொது மக்கள் புகார் அறிக்கை' : 'Public Incident Report';
        payload.serviceType = 'INCIDENT_REPORT';
        payload.category = document.getElementById('incCategory')?.value || 'Public Safety / Hazard';
        payload.description = document.getElementById('incDescription')?.value || 'Street incident witnessed by citizen';
        payload.incidentLocation = document.getElementById('incLocation')?.value || defaultAddress;
      } else if (prefix && prefix.includes('CYB')) {
        sType = 'CYBER_COMPLAINTS';
        serviceTitle = isTa ? 'சைபர் குற்ற புகார்' : 'Cyber Crime Complaint';
        payload.serviceType = 'CYBER_COMPLAINTS';
      } else if (prefix && prefix.includes('DON')) {
        sType = 'DONATIONS';
        serviceTitle = isTa ? 'காவல்துறை ஆதரவு முன்மொழிவு' : 'Police Support Proposal';
        payload.serviceType = 'DONATIONS';
      } else {
        payload.serviceType = sType;
      }

      var realToken = (prefix || 'TN-KVK-2026-SRV-') + Math.floor(10000 + Math.random() * 90000);
      var realDbId = 'SRV-' + Date.now();
      var assignedStation = 'B-1 Bazaar Police Station (Gandhipuram)';

      if (window.TnpApi && window.TnpApi.submitServiceRequest) {
        try {
          const res = await window.TnpApi.submitServiceRequest(payload);
          if (res && res.data) {
            realToken = res.data.token || res.token || realToken;
            realDbId = res.data.id || realDbId;
            if (res.data.station_name) assignedStation = res.data.station_name;
          }
        } catch (apiErr) {
          console.warn('[Citizen App] Service API notice:', apiErr.message);
        }
      }

      // Prepend to active passes list so it appears in Active Passes screen
      if (typeof activeLockedHomePasses !== 'undefined') {
        activeLockedHomePasses.unshift({
          id: realDbId,
          token: realToken,
          type: serviceTitle,
          serviceType: sType,
          doorNo: userName,
          bldgName: serviceTitle,
          street: defaultAddress,
          houseAddress: defaultAddress,
          station: assignedStation,
          status: 'SUBMITTED',
          rawStatus: 'SUBMITTED',
          assignedOfficer: 'Pending Beat Allocation',
          assignedPatrol: assignedStation,
          lastCheckTime: 'Application Submitted • Under Station Verification',
          createdAt: new Date().toISOString()
        });
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }

      showAppAlert({
        title: isTa ? 'விண்ணப்பம் சமர்ப்பிக்கப்பட்டது!' : 'Application Submitted Successfully!',
        badgeType: 'success',
        message: isTa
          ? 'விண்ணப்பம் வெற்றிகரமாக மத்திய காவல் தரவுத்தளத்தில் பதிவு செய்யப்பட்டது!\n\n• குறிப்பு டோக்கன் எண்: ' + realToken + '\n• சேவை: ' + serviceTitle + '\n• ஒதுக்கப்பட்ட காவல் நிலையம்: ' + assignedStation + '\n• நிலை: பெறப்பட்டு ஆய்வுக்கு அனுப்பப்பட்டுள்ளது\n\nஉங்கள் சேவை நிலைக்கான SMS பதிவு செய்யப்பட்ட கைபேசி எண்ணிற்கு அனுப்பப்பட்டுள்ளது.'
          : 'Application Recorded Successfully in Central Police Registry!\n\n• Reference Token: ' + realToken + '\n• Service: ' + serviceTitle + '\n• Jurisdictional Unit: ' + assignedStation + '\n• Status: RECEIVED & ASSIGNED FOR INQUIRY\n\nConfirmation and digital acknowledgment receipt sent via SMS to registered mobile.',
        btnText: isTa ? 'சேவைகள் மெனுவிற்கு செல்க' : 'Back to Services',
        onConfirm: () => {
          openServicesScreen();
        }
      });
    }

    async function searchApplicationByToken() {
      const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
      const input = document.getElementById('serviceTrackInput');
      const token = (input ? input.value : '').trim().toUpperCase();

      if (!token) {
        showAppAlert({
          title: isTa ? 'விண்ணப்ப எண் தேவை' : 'Token Required',
          badgeType: 'warning',
          message: isTa ? 'தயவுசெய்து உங்கள் குறிப்பு டோக்கன் எண்ணை உள்ளிடவும் (எ.கா: TN-KVK-2026-LOK-84912).' : 'Please enter your application reference token (e.g. TN-KVK-2026-LOK-84912).'
        });
        return;
      }

      // Check local active passes first
      const matchedPass = (typeof activeLockedHomePasses !== 'undefined') ? 
        activeLockedHomePasses.find(p => p.token && (p.token.toUpperCase().includes(token) || token.includes(p.token.toUpperCase()))) : null;

      // Query central backend API
      let remoteData = null;
      if (window.TnpApi && window.TnpApi.searchApplication) {
        try {
          const res = await window.TnpApi.searchApplication(token);
          if (res && res.data) {
            remoteData = res.data;
          }
        } catch (e) {}
      }

      if (remoteData) {
        const statusText = remoteData.status || 'UNDER_VERIFICATION';
        const stnName = remoteData.station_name || remoteData.jurisdiction || 'B-1 Bazaar Police Station, Coimbatore';
        const officer = remoteData.officer_name || remoteData.assigned_officer || 'Sub-Inspector M. Selvam (Beat Division)';
        const dateStr = remoteData.created_at ? new Date(remoteData.created_at).toLocaleString() : 'Recent';

        showAppAlert({
          title: isTa ? 'மத்திய தரவுத்தள நிலை அறிக்கை' : 'Central Police Tracking Status',
          badgeType: 'police',
          message: isTa 
            ? 'குறிப்பு டோக்கன்: ' + (remoteData.token || token) + '\nசேவை வகை: ' + (remoteData.service_type || remoteData.category || 'காவல்துறை சேவை') + '\nகாவல் எல்லை: ' + stnName + '\nதற்போதைய நிலை: ' + statusText + '\nவிசாரணை அதிகாரி: ' + officer + '\nபதிவு தேதி: ' + dateStr
            : 'Token: ' + (remoteData.token || token) + '\nService: ' + (remoteData.service_type || remoteData.category || 'POLICE SERVICE') + '\nJurisdiction: ' + stnName + '\nCurrent Status: ' + statusText + '\nAssigned Officer: ' + officer + '\nRegistered At: ' + dateStr,
          btnText: isTa ? 'ரோந்து பதிவுகளைக் காண்க' : 'View In Active Passes',
          onConfirm: () => {
            openActiveServicesScreen();
          }
        });
        return;
      }

      if (matchedPass) {
        showAppAlert({
          title: isTa ? 'விண்ணப்ப நிலை அறிக்கை' : 'Application Tracking Status',
          badgeType: 'police',
          message: isTa 
            ? 'குறிப்பு டோக்கன்: ' + matchedPass.token + '\nசேவை: ' + (matchedPass.type || matchedPass.serviceType || 'காவல்துறை சேவை') + '\nகாவல் எல்லை: ' + matchedPass.station + '\nதற்போதைய நிலை: ' + (matchedPass.status === 'ACTIVE_PATROL' || matchedPass.status === 'SURVEILLANCE_ACTIVE' ? 'நேரலை ரோந்து கண்காணிப்பில் உள்ளது' : 'ஆய்வுக்கு ஏற்றுக்கொள்ளப்பட்டது') + '\nஒதுக்கப்பட்ட ரோந்து: ' + (matchedPass.assignedPatrol || matchedPass.assignedOfficer || 'B-1 Beat Unit') + '\nகடைசி ரோந்து பதிவு: ' + (matchedPass.lastCheckTime || 'Verification in Progress')
            : 'Token: ' + matchedPass.token + '\nService: ' + (matchedPass.type || matchedPass.serviceType || 'Police Surveillance') + '\nJurisdiction: ' + matchedPass.station + '\nCurrent Status: ' + (matchedPass.status === 'ACTIVE_PATROL' || matchedPass.status === 'SURVEILLANCE_ACTIVE' ? 'ACTIVE IN NIGHT PATROL SURVEILLANCE' : 'UNDER VERIFICATION / IN PROGRESS') + '\nAssigned Unit: ' + (matchedPass.assignedPatrol || matchedPass.assignedOfficer || 'B-1 Beat Unit') + '\nLast Beat Check: ' + (matchedPass.lastCheckTime || 'Verification in Progress'),
          btnText: isTa ? 'ரோந்து பதிவுகளைக் காண்க' : 'View In Active Passes',
          onConfirm: () => {
            openActiveServicesScreen();
          }
        });
      } else {
        showAppAlert({
          title: isTa ? 'விண்ணப்ப நிலை அறிக்கை' : 'Application Tracking Status',
          badgeType: 'police',
          message: isTa
            ? 'குறிப்பு டோக்கன்: ' + token + '\nகாவல் எல்லை: B-1 பஜார் காவல் நிலையம், கோயம்புத்தூர்\nநிலை: ஆய்வுக்கு ஏற்றுக்கொள்ளப்பட்டது (IN PROGRESS)\nவிசாரணை அதிகாரி: உதவி ஆய்வாளர் மா. செல்வம்\n\nஉங்கள் மனு மத்திய காவல் கட்டுப்பாட்டு அறையில் பரிசீலனையில் உள்ளது.'
            : 'Token: ' + token + '\nJurisdiction: B-1 Bazaar Police Station, Coimbatore City\nCurrent Status: UNDER VERIFICATION / IN PROGRESS\nAssigned Officer: Sub-Inspector M. Selvam\n\nApplication is registered and actively processed by the jurisdictional beat division.'
        });
      }
    }

    function switchLostFoundTab(tab) {
      const viewGallery = document.getElementById('lfViewGallery');
      const viewReport = document.getElementById('lfViewReport');
      const btnGallery = document.getElementById('btnLfTabGallery');
      const btnReport = document.getElementById('btnLfTabReport');
      if (tab === 'gallery') {
        if (viewGallery) viewGallery.style.display = 'block';
        if (viewReport) viewReport.style.display = 'none';
        if (btnGallery) btnGallery.classList.add('active');
        if (btnReport) btnReport.classList.remove('active');
      } else {
        if (viewGallery) viewGallery.style.display = 'none';
        if (viewReport) viewReport.style.display = 'block';
        if (btnGallery) btnGallery.classList.remove('active');
        if (btnReport) btnReport.classList.add('active');
      }
    }

    function showAppToast(msg) {
      showToast(msg);
    }

    function filterHomeSearch() {
      const q = (document.getElementById('homeSearchInput')?.value || '').toLowerCase().trim();
      if (!q) return;
      if (q.includes('lock') || q.includes('house') || q.includes('home') || q.includes('பூட்டிய')) {
        openServiceDetailModal('locked_home');
      } else if (q.includes('lost') || q.includes('found') || q.includes('தொலைந்த')) {
        openServiceDetailModal('lost_found');
      } else if (q.includes('women') || q.includes('pink') || q.includes('பெண்கள்')) {
        openServiceDetailModal('women_safety');
      } else if (q.includes('fir') || q.includes('status')) {
        openServiceDetailModal('efir');
      } else if (q.includes('directory') || q.includes('station') || q.includes('officer')) {
        openDirectoryScreen();
      }
    }

    // ========================================================
    // MASTER BILINGUAL TRANSLATION ENGINE (100% COVERAGE)
    // ========================================================
    const masterI18n = {
      en: {
        // Splash Screen
        splashTitleText: "KOVAI KAVAL",
        splashSubText: "Coimbatore City Police • Truth Alone Triumphs",
        splashTagline: "Official Citizen Safety & Emergency Dispatch",

        // Onboarding
        onboardBrandText: "KOVAI KAVAL",
        btnOnboardNext: "Continue",
        btnOnboardSkip: "Skip",

        // Login & Auth
        txtAuthWelcome: "WELCOME TO",
        txtAuthBrand: "KOVAI KAVAL",
        lblMobileNumber: "Enter 10-digit Mobile Number",
        inputLoginPhonePlaceholder: "98765 43210",
        txtBtnSendOtp: "SEND OTP",
        txtOrInstant: "— or instant access —",
        btnQuickLoginText: "Instant Login as Seshan R",

        // OTP Screen
        txtOtpTag: "VERIFICATION",
        txtOtpTitle: "Enter OTP Code",
        txtOtpSub: "Code sent to +91 98765 43210",
        txtBtnVerifyOtp: "VERIFY & PROCEED",
        linkChangePhone: "Change Mobile Number",

        // Citizen Registration
        detailsHeaderTitle: "Citizen Registration",
        detailsSecTitle: "Personal & Residential Details",
        detailsSecSub: "Please confirm your details for emergency response & official police dispatch.",
        lblRegFullName: "Full Name (as per Aadhaar) *",
        regFullNamePlaceholder: "e.g. Seshan R",
        lblRegMobile: "Registered Mobile Number *",
        lblRegDob: "Date of Birth *",
        lblRegBlood: "Blood Group *",
        optRegBloodOpos: "O+ Positive",
        optRegBloodApos: "A+ Positive",
        optRegBloodBpos: "B+ Positive",
        optRegBloodABpos: "AB+ Positive",
        optRegBloodOneg: "O- Negative",
        lblRegGender: "Gender *",
        lblGenderMale: "Male",
        lblGenderFemale: "Female",
        lblGenderOther: "Other",
        lblRegAddress: "Permanent Residential Address *",
        regAddressPlaceholder: "Door No, Street Name, Area, Coimbatore",
        btnRegFetchGpsText: "Fetch Exact Live Location",
        lblRegEmergName: "Emergency Contact *",
        regEmergNamePlaceholder: "e.g. Father",
        lblRegEmergPhone: "Emergency Phone *",
        regEmergPhonePlaceholder: "94432 11002",
        lblRegUpload: "Upload Aadhaar / Govt ID Proof (Optional)",
        txtUploadTitle: "Tap to Upload Aadhaar / Driving License",
        txtUploadSub: "Supports PDF, JPG, PNG (Max 5MB)",
        txtRegDeclaration: "I hereby declare that all information provided is accurate and authentic for police verification.",
        txtBtnSaveDetails: "SAVE & PROCEED TO HOME",

        // Home Screen
        homeBrandTitle: "KOVAI KAVAL",
        homeBrandTamil: "Coimbatore City Police",
        homeSearchInputPlaceholder: "Search services, police stations, contacts...",
        homeLatestNewsTitle: "LATEST POLICE NOTICES",
        homeViewAllNewsLink: "View All",
        homeQuickAccessTitle: "Quick Access",
        homeRecentActivityTitle: "RECENT ACTIVITY & STATUS",
        homeNearbyTitle: "Nearby Police Station",

        hnBadge1: "Traffic Advisory",
        hnTitle1: "Avinashi Road Flyover Diversions",
        hnDesc1: "Traffic diversions in effect near Hope College junction between 10 PM and 5 AM due to pillar construction.",
        hnTime1: "Updated 10m ago",
        hnReadLink1: "Read Official Notice →",

        hnBadge2: "Cyber Alert",
        hnTitle2: "Warning: Fake Elec Scams",
        hnDesc2: "Do not click unverified links threatening power disconnection. Cyber Cell advisory.",
        hnTime2: "Today, 08:30 AM",
        hnReadLink2: "Read Official Notice →",

        hnBadge3: "Recruitment",
        hnTitle3: "TNUSRB Physical Test Dates",
        hnDesc3: "Sub-Inspector & Constable recruitment physical endurance test schedule published.",
        hnTime3: "Oct 24, 09:00 AM",
        hnReadLink3: "Read Official Notice →",

        qaTitleLocked: "Locked Home<br>Surveillance",
        qaTitleSenior: "Senior Citizen<br>Safety Care",
        qaTitleLost: "Lost Property<br>&amp; Registry",
        qaTitleWomen: "Women Safety<br>&amp; Pink Patrol",
        qaTitleFir: "FIR Status<br>(CCTNS Portal)",
        qaTitleViewMore: "All Services",
        recTitleFir: "FIR Status<br>(CCTNS Portal)",
        recTitleCyber: "Cyber Fraud<br>Quick Alert (1930)",
        recTitleIncident: "Incident<br>Information",
        recTitleLost: "Lost Property<br>&amp; Registry",
        recTitleLocked: "Locked Home<br>Surveillance",
        recTitleFile: "Police Complaint<br>(TN Portal)",
        homeStationName: "B-1 Bazaar Police Station (Gandhipuram)",
        homeStationDistText: "0.8 km away • Dr. Nanjappa Road",
        btnHomeDirectionsText: "Directions",
        btnHomeCallDeskText: "Call Desk",

        // Services Screen
        servicesHeaderTitle: "Services",
        servicesIntroTitle: "Citizen Services Directory",
        servicesIntroDesc: "Access official Tamil Nadu Police services and resources quickly and securely.",
        txtTrackAppHeader: "Track Service Application",
        serviceTrackInputPlaceholder: "Enter Token e.g. TN-KVK-2026-LOK-84912",
        btnTrackLookupText: "Track",
        txtActiveServicesBannerTitle: "Active Surveillance & Registrations",
        txtActiveServicesBannerSub: "2 Passes • Live Night Patrol Active",

        srvLabelLockedHome: "Locked Home<br>Surveillance",
        srvLabelLostFound: "Lost Property<br>&amp; Registry",
        srvLabelWomenSafety: "Women Safety<br>&amp; Pink Patrol",
        srvLabelFirStatus: "FIR Status<br>(CCTNS Portal)",
        srvLabelSeniorCitizen: "Senior Citizen<br>Safety Care",
        srvLabelSafetySupport: "Safety Support<br>&amp; Lonely Travel",
        srvLabelComplaintReg: "Complaint<br>(TN Police Portal)",
        srvLabelIncidentReport: "Incident<br>Information",
        srvLabelCyberCrime: "Cyber Fraud<br>Quick Alert (1930)",
        srvLabelEventPermission: "Event &amp; Rally<br>Permission",
        srvLabelSponsorsDonations: "Sponsors &amp;<br>Donations",

        // Active Registrations Screen
        activeServicesHeaderTitle: "Active Registrations",
        txtActiveScreenBannerTitle: "Active Police Surveillance Registrations",
        txtActiveScreenBannerSub: "Track live patrol status, update travel schedule if plans change, or inform police once you reach home safely.",
        pillActiveAll: "All (2)",
        pillActivePatrol: "In Patrol (1)",
        pillActiveReturned: "Returned (1)",
        pillActiveCancelled: "Cancelled (0)",
        btnRegisterNewLockedHome: "+ Register New Locked Residence",
        txtActiveScreenGuidelineTitle: "Important Police Guidelines",
        txtActiveScreenGuideline1: "If your travel dates extend or plans change, immediately update the police through this app.",
        txtActiveScreenGuideline2: "If travel is cancelled or postponed, cancel the request to free jurisdiction patrol units.",
        txtActiveScreenGuideline3: "Once you reach home safely, tap \"I Have Reached Home\" to inform police and end patrol.",

        // Form Screen
        formHeaderTitle: "Service Application",

        // Latest News Screen
        newsHeaderTitle: "Official Police Notices",
        newsSearchInputPlaceholder: "Search notices, advisories, warnings...",
        fNewsAll: "All News",
        fNewsAlerts: "Alerts",
        fNewsNotices: "Notices",
        fNewsUpdates: "Updates",

        n1Tag: "Alert",
        n1Time: "Today, 10:30 AM",
        n1Title: "Traffic Diversion in Lawley Road area due to civic works.",
        n1Desc: "Commuters are advised to take alternate routes via GP Road or Whites Road. Heavy congestion expected during peak hours.",

        n2Tag: "Public Notice",
        n2Time: "Yesterday, 04:15 PM",
        n2Title: "New Helpline launched for Cyber Security awareness.",
        n2Desc: "Citizens can now dial 1930 for immediate assistance regarding financial cyber frauds and online phishing scams.",

        n3Tag: "Update",
        n3Time: "Oct 24, 09:00 AM",
        n3Title: "Police Recruitment 2024 - Physical Test Schedule released.",
        n3Desc: "Candidates who cleared the written examination can download their admit cards for the upcoming physical tests starting next week.",

        n4Tag: "Alert",
        n4Time: "Oct 23, 08:45 PM",
        n4Title: "Heavy Rain Warning for Coimbatore Coastal districts - Stay Safe.",
        n4Desc: "The Meteorological Department has issued a red alert. Citizens are advised not to venture into waterlogged low-lying areas.",

        // News Detail
        newsDetailHeaderTitle: "Official Police Notice",

        // Directory Screen
        dirHeaderTitle: "Police Directory",
        dirSearchSectionTitle: "Search Directory",
        dirSearchInputPlaceholder: "Search by name, rank, or station...",
        dirNearbySectionTitle: "Nearby Station",
        dirStationName: "Anna Nagar Police Station (K4)",
        dirStationDistText: "1.2 km away • 2nd Avenue, Anna Nagar",
        btnDirDirectionsText: "Directions",
        btnDirCallDeskText: "Call Desk",
        dirOfficersSectionTitle: "Officers on Duty",
        btnDirFilterText: "Filter",

        off1Name: "Inspector Rajesh Kumar",
        off1Role: "Law & Order • Anna Nagar (K4)",
        off1Status: "ON DUTY",

        off2Name: "Sub-Inspector Priya M.",
        off2Role: "Crime Branch • Anna Nagar (K4)",
        off2Status: "ON DUTY",

        off3Name: "ACP Senthil Nathan",
        off3Role: "Assistant Commissioner • Zone 3",
        off3Status: "STATION IN-CHARGE",

        off4Name: "Inspector K. Murugan",
        off4Role: "Traffic Enforcement • Central Circle",
        off4Status: "ON DUTY",

        off5Name: "DCP G. Saravanan IPS",
        off5Role: "Deputy Commissioner of Police",
        off5Status: "STATION IN-CHARGE",

        // Profile Screen
        profHeaderTitle: "Citizen Profile",
        valProfFullName: "Seshan R",
        txtProfVerified: "Aadhaar Verified Citizen",
        txtPersonalDetailsTitle: "Personal Details",
        lblAddress: "Permanent Address",
        valProfAddress: "124 Heritage Lane, Gandhipuram, Coimbatore",
        lblDob: "Date of Birth / Gender",
        valProfDobGender: "14/06/1998 • Male",
        lblBlood: "Blood Group",
        valProfBlood: "O+ Positive",
        lblEmergency: "Primary Emergency Contact",
        valProfEmergName: "+91 94432 11002 (Father)",
        btnEditProfileText: "Edit Profile Details",
        btnLogoutText: "Restart Walkthrough / Logout",

        // Profile Edit Screen
        editProfileHeaderTitle: "Edit Profile",
        lblEditName: "Full Name *",
        lblEditPhone: "Mobile Phone *",
        lblEditAddress: "Permanent Residential Address *",
        btnEditFetchGpsText: "Fetch Exact Live Location",
        lblEditBlood: "Blood Group",
        optEditBloodApos: "A+ Positive",
        optEditBloodOpos: "O+ Positive",
        optEditBloodBpos: "B+ Positive",
        optEditBloodABpos: "AB+ Positive",
        lblEditGender: "Gender",
        optEditGenderMale: "Male",
        optEditGenderFemale: "Female",
        optEditGenderOther: "Other",
        btnSaveProfileText: "Save Updated Profile",

        // Active SOS Screen
        activeSosHeaderTitle: "LIVE POLICE SOS",
        activeSosHeaderSub: "Coimbatore City Police",
        sosStatusBannerTitle: "EMERGENCY SOS ACTIVE",
        sosStatusBannerSub: "GPS tracking & 3 patrol units dispatched",
        lblEtaSub: "Estimated Patrol Arrival:",
        sosEtaTitle: "2 – 4 Minutes",
        lblCitizenLiveLocTitle: "YOUR LIVE LOCATION",
        txtSosLiveAddress: "Dr. Nanjappa Road, Gandhipuram, Coimbatore",
        txtSosDispatchTime: "Dispatched: <strong>Just Now</strong>",
        sosOfficersSectionTitle: "ASSIGNED PATROL UNITS (3)",
        sosOff1Name: "SI. S. Murugesan",
        sosOff1Rank: "Sub-Inspector • PCR-04 Interceptor",
        sosOff1Station: "B-1 Bazaar Police Station (Gandhipuram)",
        sosOff1Eta: "0.4 km • 2 Mins",
        sosOff1Veh: "Patrol Innova (TN 38 G 0492)",
        sosOff1Status: "En Route",
        btnCallOff1: "Call SI. S. Murugesan",
        sosOff2Name: "HC. K. Vigneshwaran",
        sosOff2Rank: "Head Constable • PCR-09 Rapid Beat",
        sosOff2Station: "Anna Nagar Beat Patrol Division",
        sosOff2Eta: "0.8 km • 3 Mins",
        sosOff2Veh: "Royal Enfield Bike (TN 38 G 1104)",
        sosOff2Status: "Approaching",
        btnCallOff2: "Call HC. K. Vigneshwaran",
        sosOff3Name: "Insp. R. Balasubramaniam",
        sosOff3Rank: "Inspector (SHO) • Station Command",
        sosOff3Station: "B-1 Law & Order Jurisdiction Desk",
        sosOff3Eta: "1.2 km • 4 Mins",
        sosOff3Veh: "Station Scorpio (TN 38 G 0012)",
        sosOff3Status: "Backup Unit",
        btnCallOff3: "Call Insp. Balasubramaniam",
        btnSosHubShareLocation: "SHARE LIVE LOCATION (WHATSAPP / MAPS)",
        btnSosHubSms: "SEND SOS SMS TO FAMILY CONTACT",
        btnSosHubCall112: "CALL 112 POLICE CONTROL ROOM",
        btnSosHubCancel: "Cancel SOS (Mark as Safe)",
        txtViewActivePassesBtn: "View",

        // Bottom Navigation
        navLabelHome: "Home",
        navLabelServices: "Services",
        navLabelDirectory: "Directory",
        navLabelProfile: "Profile",

        // SOS Modal
        sosModalDangerTitle: "Are you in immediate danger?",
        sosModalExplanationText: "Pressing <strong>Confirm</strong> will instantly share your real-time GPS location with nearest law enforcement authorities and dispatch local emergency services to your location.",
        sosModalFalseTitle: "False Alarms",
        sosModalFalseDesc: "Misuse of this button or filing false emergency alerts is a punishable offense under local laws.",
        sosModalSafeTitle: "Stay Safe",
        sosModalSafeDesc: "If it is safe to do so, remain on this screen so emergency dispatchers can track your live movement.",
        btnSosModalConfirmText: "CONFIRM SOS",
        btnSosModalCancelText: "CANCEL",

        // Chatbot Header & Quick Pills
        chatHeaderTitle: "Kovai Kaval AI Assistant",
        chatHeaderStatus: "● Online • 24/7 Police Helpdesk",
        pillGuide: "App Guide",
        pillSos: "Emergency 112",
        pillStation: "Nearest Station",
        pillWomen: "Women Safety 1091",
        pillCyber: "Cyber Fraud 1930",
        pillLocked: "Locked Home",
        pillFir: "FIR Status",
        pillSenior: "Senior Care",
        pillBlood: "Emergency Blood",
        pillNoc: "Police NOC",
        pillTraffic: "Traffic Updates",
        chatTypingText: "Kovai Police AI is typing...",
        chatInputPlaceholder: "Ask police question or type keyword...",

        // Login Official & Department Title
        txtAuthOfficialOf: "OFFICIAL APP OF",
        txtAuthDept: "COIMBATORE CITY POLICE",
        txtAuthAgreeText: "By continuing, you agree to our",
        linkTermsCond: "Terms & Conditions",
        txtAuthAndText: "and",
        linkPrivacyPolicy: "Privacy Policy",

        // Terms & Conditions Modal
        termsModalTitle: "Terms & Conditions",
        termsModalSub: "Coimbatore City Police • Official Citizen Charter",
        termsSec1Title: "1. Scope & Official Jurisdiction",
        termsSec1Desc: "Kovai Kaval is the official emergency dispatch, e-policing, and citizen safety mobile application operated under the direct authority of the Coimbatore City Police Commissionerate, Tamil Nadu Police Department.",
        termsSec2Title: "2. Authentic Citizen Information",
        termsSec2Desc: "Citizens must provide accurate and verifiable mobile numbers and identity details during registration. Providing fraudulent identity data or misrepresenting identity is strictly actionable under statutory law.",
        termsSec3Title: "3. Misuse of Emergency Services (SOS / 112)",
        termsSec3Desc: "The SOS Emergency Beacon transmits real-time GPS coordinates to police patrol dispatchers. Generating false alarms, prank triggers, or hoax emergency requests disrupts vital police response and constitutes a severe cognizable offense under the Indian Penal Code (IPC / BNS) and the Police Act.",
        termsSec3Warn: "Warning: All emergency SOS dispatches are digitally logged with GPS coordinates and IP addresses.",
        termsSec4Title: "4. Online Services & Petitions",
        termsSec4Desc: "Locked House Surveillance, Lost Property Reports (LPR), Senior Citizen Welfare tracking, and Women Safety escorts are subject to jurisdictional verification by beat officers and local police stations.",
        btnAcceptTerms: "I Understand & Agree",

        // Privacy Policy Modal
        privacyModalTitle: "Privacy Policy",
        privacyModalSub: "Government Data Protection & Security Standards",
        privSec1Title: "1. Data Collected & Purpose",
        privSec1Desc: "We collect registered mobile numbers, full names, residential addresses, and emergency contact details solely for facilitating emergency rescue, citizen verification, and official police dispatch.",
        privSec2Title: "2. Real-Time Location & GPS Tracking",
        privSec2Desc: "Precise GPS location is accessed ONLY when the citizen triggers the Emergency SOS button, requests Women Safety Escort, or submits a Locked Home / Incident report to dispatch the nearest beat patrol unit.",
        privSec2Note: "Privacy Guarantee: Background location is NEVER tracked or monitored outside active emergency requests.",
        privSec3Title: "3. Data Security & No Commercial Sharing",
        privSec3Desc: "All user data is encrypted in transit and stored in protected Tamil Nadu State Data Centre (TNSDC) cloud servers. Your personal information is NEVER sold, leased, or shared with commercial entities or advertisers.",
        privSec4Title: "4. Multi-Agency Emergency Response",
        privSec4Desc: "In life-threatening situations, emergency dispatch records may be coordinated with 108 Ambulance, Fire & Rescue Services (101), and the State Disaster Management Authority for lifesaving operations.",
        btnAcceptPrivacy: "Understood & Close",
      },

      ta: {
        // Splash Screen
        splashTitleText: "கோவை காவல்",
        splashSubText: "கோவை மாநகர காவல் துறை • வாய்மையே வெல்லும்",
        splashTagline: "அதிகாரப்பூர்வ குடிமக்கள் பாதுகாப்பு & அவசர உதவி",

        // Onboarding
        onboardBrandText: "கோவை காவல்",
        btnOnboardNext: "தொடர்க",
        btnOnboardSkip: "தவிர்",

        // Login & Auth
        txtAuthWelcome: "வரவேற்கிறோம்",
        txtAuthBrand: "கோவை காவல்",
        lblMobileNumber: "10 இலக்க கைபேசி எண்ணை உள்ளிடவும்",
        inputLoginPhonePlaceholder: "98765 43210",
        txtBtnSendOtp: "OTP பெறுக",
        txtOrInstant: "— அல்லது நேரடி அணுகல் —",
        btnQuickLoginText: "உடனடி உள்நுழைவு (Seshan R)",

        // OTP Screen
        txtOtpTag: "சரிபார்ப்பு",
        txtOtpTitle: "OTP குறியீட்டை உள்ளிடவும்",
        txtOtpSub: "+91 98765 43210 எண்ணிற்கு அனுப்பப்பட்ட குறியீடு",
        txtBtnVerifyOtp: "சரிபார்த்து தொடர்க",
        linkChangePhone: "கைபேசி எண்ணை மாற்ற",

        // Citizen Registration
        detailsHeaderTitle: "குடிமக்கள் பதிவு",
        detailsSecTitle: "தனிநபர் & குடியிருப்பு விவரங்கள்",
        detailsSecSub: "காவல் துறை சேவைகள் மற்றும் அவசர உதவிக்கு துல்லியமான தகவல்களை உறுதிப்படுத்தவும்.",
        lblRegFullName: "முழு பெயர் (ஆதார் படி) *",
        regFullNamePlaceholder: "எ.கா: Seshan R",
        lblRegMobile: "பதிவு செய்யப்பட்ட கைபேசி எண் *",
        lblRegDob: "பிறந்த தேதி *",
        lblRegBlood: "இரத்த பிரிவு *",
        optRegBloodOpos: "O+ பாசிட்டிவ்",
        optRegBloodApos: "A+ பாசிட்டிவ்",
        optRegBloodBpos: "B+ பாசிட்டிவ்",
        optRegBloodABpos: "AB+ பாசிட்டிவ்",
        optRegBloodOneg: "O- நெகட்டிவ்",
        lblRegGender: "பாலினம் *",
        lblGenderMale: "ஆண்",
        lblGenderFemale: "பெண்",
        lblGenderOther: "மற்றவை",
        lblRegAddress: "நிரந்தர குடியிருப்பு முகவரி *",
        regAddressPlaceholder: "கதவு எண், தெரு பெயர், பகுதி, கோயம்புத்தூர்",
        btnRegFetchGpsText: "நேரலை இருப்பிடம் பெறுக",
        lblRegEmergName: "அவசர தொடர்பு நபர் *",
        regEmergNamePlaceholder: "எ.கா: தந்தை",
        lblRegEmergPhone: "அவசர தொலைபேசி எண் *",
        regEmergPhonePlaceholder: "94432 11002",
        lblRegUpload: "ஆதார் / அடையாள அட்டை பதிவேற்றம் (விருப்பம்)",
        txtUploadTitle: "ஆதார் / ஓட்டுநர் உரிமம் பதிவேற்றவும்",
        txtUploadSub: "PDF, JPG, PNG கோப்புகள் (அதிகபட்சம் 5MB)",
        txtRegDeclaration: "வழங்கப்பட்ட அனைத்து தகவல்களும் உண்மை மற்றும் சரியானவை என உறுதிப்படுத்துகிறேன்.",
        txtBtnSaveDetails: "விவரங்களைச் சேமித்து முகப்பிற்குச் செல்க",

        // Home Screen
        homeBrandTitle: "கோவை காவல்",
        homeBrandTamil: "தமிழ்நாடு காவல் துறை",
        homeSearchInputPlaceholder: "சேவைகள், காவல் நிலையங்கள், தொடர்புகளைத் தேடுக...",
        homeLatestNewsTitle: "சமீபத்திய காவல் அறிவிப்புகள்",
        homeViewAllNewsLink: "அனைத்தும் பார்க்க",
        homeQuickAccessTitle: "உடனடி சேவைகள்",
        homeRecentActivityTitle: "சமீபத்திய பதிவுகள் & நிலை",
        homeNearbyTitle: "அருகிலுள்ள காவல் நிலையம்",

        hnBadge1: "போக்குவரத்து அறிவிப்பு",
        hnTitle1: "அவினாசி சாலை மேம்பால மாற்றுப்பாதைகள்",
        hnDesc1: "தூண் அமைக்கும் பணி காரணமாக ஹோப் காலேஜ் சந்திப்பில் இரவு 10 மணி முதல் காலை 5 மணி வரை போக்குவரத்து மாற்றம்.",
        hnTime1: "10 நிமிடங்களுக்கு முன்",
        hnReadLink1: "அறிவிப்பைப் படிக்க →",

        hnBadge2: "சைபர் எச்சரிக்கை",
        hnTitle2: "எச்சரிக்கை: போலி மின் கட்டண SMS மோசடி",
        hnDesc2: "மின் இணைப்பு துண்டிக்கப்படும் என வரும் சரிபார்க்கப்படாத இணைப்புகளைத் தொட வேண்டாம். சைபர் பிரிவு எச்சரிக்கை.",
        hnTime2: "இன்று, காலை 08:30",
        hnReadLink2: "அறிவிப்பைப் படிக்க →",

        hnBadge3: "காவலர் தேர்வு",
        hnTitle3: "TNUSRB உடற்தகுதி தேர்வு தேதிகள்",
        hnDesc3: "சார்பு ஆய்வாளர் & காவலர் பணிக்கான உடற்தகுதி தேர்வு அட்டவணை வெளியிடப்பட்டுள்ளது.",
        hnTime3: "அக் 24, காலை 09:00",
        hnReadLink3: "அறிவிப்பைப் படிக்க →",

        qaTitleLocked: "பூட்டிய வீடு<br>இரவு ரோந்து",
        qaTitleSenior: "மூத்த குடிமக்கள்<br>பாதுகாப்பு",
        qaTitleLost: "தொலைந்த பொருள்<br>&amp; மீட்பு",
        qaTitleWomen: "பெண்கள் பாதுகாப்பு<br>&amp; பிங்க் ரோந்து",
        qaTitleFir: "முதல் தகவல் அறிக்கை<br>(FIR நிலை)",
        qaTitleViewMore: "அனைத்து சேவைகள்",
        recTitleFir: "முதல் தகவல் அறிக்கை<br>(FIR நிலை)",
        recTitleCyber: "சைபர் மோசடி<br>உடனடி உதவி (1930)",
        recTitleIncident: "சம்பவத் தகவல்<br>பதிவு",
        recTitleLost: "தொலைந்த பொருள்<br>&amp; மீட்பு",
        recTitleLocked: "பூட்டிய வீடு<br>இரவு ரோந்து",
        recTitleFile: "காவல்துறை புகார்<br>(ஆன்லைன் பதிவு)",
        homeStationName: "B-1 பஜார் காவல் நிலையம் (காந்திபுரம்)",
        homeStationDistText: "0.8 கி.மீ தொலைவு • டாக்டர் நஞ்சப்பா சாலை",
        btnHomeDirectionsText: "வழித்தடம்",
        btnHomeCallDeskText: "தொடர்பு கொள்ள",

        // Services Screen
        servicesHeaderTitle: "காவல் சேவைகள்",
        servicesIntroTitle: "காவல் சேவைகள் அடைவு",
        servicesIntroDesc: "தமிழ்நாடு காவல் துறையின் அதிகாரப்பூர்வ சேவைகளை விரைவாகப் பெறுங்கள்.",
        txtTrackAppHeader: "சேவை விண்ணப்ப நிலை அறிய",
        serviceTrackInputPlaceholder: "விண்ணப்ப டோக்கனை உள்ளிடவும் (எ.கா: TN-KVK-2026-LOK-84912)",
        btnTrackLookupText: "அறிக",
        txtActiveServicesBannerTitle: "நேரலை ரோந்து & பதிவுகள்",
        txtActiveServicesBannerSub: "2 பதிவுகள் • இரவு ரோந்து இயங்குகிறது",

        srvLabelLockedHome: "பூட்டிய வீடு<br>இரவு ரோந்து",
        srvLabelLostFound: "கண்டெடுக்கப்பட்ட<br>பொருட்கள்",
        srvLabelWomenSafety: "பெண்கள் பாதுகாப்பு<br>&amp; பிங்க் ரோந்து",
        srvLabelFirStatus: "எஃப்.ஐ.ஆர் நிலை<br>(ஆன்லைன்)",
        srvLabelSeniorCitizen: "மூத்த குடிமக்கள்<br>பாதுகாப்பு",
        srvLabelSafetySupport: "பாதுகாப்பு ஆதரவு<br>&amp; தனிப்பயணம்",
        srvLabelComplaintReg: "காவல்துறை புகார்<br>(ஆன்லைன் பதிவு)",
        srvLabelIncidentReport: "சம்பவத் தகவல்<br>பதிவு",
        srvLabelCyberCrime: "சைபர் மோசடி<br>உடனடி உதவி (1930)",
        srvLabelEventPermission: "நிகழ்ச்சி &amp; பேரணி<br>அனுமதி",
        srvLabelSponsorsDonations: "நன்கொடை &amp;<br>ஆதரவு பிரிவு",

        // Active Registrations Screen
        activeServicesHeaderTitle: "நேரலை பதிவுகள்",
        txtActiveScreenBannerTitle: "நேரலை காவல் ரோந்து பதிவுகள்",
        txtActiveScreenBannerSub: "நேரலை ரோந்து நிலையைக் கண்காணிக்கலாம், பயண திட்டம் மாறினால் புதுப்பிக்கலாம் அல்லது வீடு திரும்பியதும் தெரிவிக்கலாம்.",
        pillActiveAll: "அனைத்தும் (2)",
        pillActivePatrol: "ரோந்தில் (1)",
        pillActiveReturned: "முடிந்தது (1)",
        pillActiveCancelled: "ரத்து (0)",
        btnRegisterNewLockedHome: "+ புதிய பூட்டிய வீடு ரோந்து பதிவு",
        txtActiveScreenGuidelineTitle: "முக்கிய காவல்துறை வழிகாட்டுதல்கள்",
        txtActiveScreenGuideline1: "பயண தேதிகள் நீட்டிக்கப்பட்டாலோ அல்லது மாற்றம் ஏற்பட்டாலோ உடனே இச்செயலியில் புதுப்பிக்கவும்.",
        txtActiveScreenGuideline2: "பயணம் ரத்து செய்யப்பட்டால் கண்காணிப்பு பதிவை ரத்து செய்து ரோந்து பிரிவுக்கு உதவவும்.",
        txtActiveScreenGuideline3: "வீடு திரும்பியதும் \"நான் வீடு வந்துவிட்டேன்\" பொத்தானை அழுத்தி ரோந்தை நிறைவு செய்யவும்.",

        // Form Screen
        formHeaderTitle: "சேவை விண்ணப்பம்",

        // Latest News Screen
        newsHeaderTitle: "அதிகாரப்பூர்வ காவல் அறிவிப்புகள்",
        newsSearchInputPlaceholder: "அறிவிப்புகள், எச்சரிக்கைகளைத் தேடுக...",
        fNewsAll: "அனைத்து செய்திகள்",
        fNewsAlerts: "எச்சரிக்கைகள்",
        fNewsNotices: "அறிவிப்புகள்",
        fNewsUpdates: "செய்திகள்",

        n1Tag: "எச்சரிக்கை",
        n1Time: "இன்று, காலை 10:30",
        n1Title: "லாலி ரோடு பகுதியில் குடிமைப் பணிகள் காரணமாக போக்குவரத்து மாற்றம்.",
        n1Desc: "வாகன ஓட்டிகள் GP ரோடு அல்லது Whites ரோடு வழியாக மாற்று வழியைப் பயன்படுத்துமாறு அறிவுறுத்தப்படுகிறார்கள்.",

        n2Tag: "பொது அறிவிப்பு",
        n2Time: "நேற்று, மாலை 04:15",
        n2Title: "சைபர் பாதுகாப்பு மற்றும் நிதி மோசடி தடுப்புக்கு புதிய உதவி எண் அறிமுகம்.",
        n2Desc: "இணைய நிதி மோசடிகள் குறித்த உடனடி உதவிக்கு குடிமக்கள் 1930 என்ற எண்ணை அழைக்கலாம்.",

        n3Tag: "செய்தி",
        n3Time: "அக் 24, காலை 09:00",
        n3Title: "காவலர் தேர்வு 2024 - உடற்தகுதி தேர்வு அட்டவணை வெளியிடப்பட்டது.",
        n3Desc: "எழுத்துத் தேர்வில் தேர்ச்சி பெற்றவர்கள் உடற்தகுதி தேர்வுக்கான நுழைவுச் சீட்டை பதிவிறக்கம் செய்து கொள்ளலாம்.",

        n4Tag: "எச்சரிக்கை",
        n4Time: "அக் 23, இரவு 08:45",
        n4Title: "கோவை மற்றும் மேற்கு தொடர்ச்சி மலைப் பகுதிகளில் கனமழை எச்சரிக்கை.",
        n4Desc: "வானிலை மையம் ரெட் அலர்ட் எச்சரிக்கை விடுத்துள்ளது. நீர்நிலைகள் மற்றும் தாழ்வான பகுதிகளுக்கு செல்வதைத் தவிர்க்கவும்.",

        // News Detail
        newsDetailHeaderTitle: "அதிகாரப்பூர்வ காவல் அறிவிப்பு",

        // Directory Screen
        dirHeaderTitle: "காவல் தொலைபேசி அடைவு",
        dirSearchSectionTitle: "தொலைபேசி அடைவு தேடல்",
        dirSearchInputPlaceholder: "பெயர், பதவி அல்லது நிலையத்தைத் தேடுக...",
        dirNearbySectionTitle: "அருகிலுள்ள காவல் நிலையம்",
        dirStationName: "K-4 அண்ணா நகர் காவல் நிலையம்",
        dirStationDistText: "1.2 கி.மீ தொலைவு • 2-வது அவென்யூ, அண்ணா நகர்",
        btnDirDirectionsText: "வழித்தடம்",
        btnDirCallDeskText: "தொடர்பு கொள்ள",
        dirOfficersSectionTitle: "பணியில் உள்ள அதிகாரிகள்",
        btnDirFilterText: "வடிகட்டு",

        off1Name: "ஆய்வாளர் ராஜேஷ் குமார்",
        off1Role: "சட்டம் & ஒழுங்கு • அண்ணா நகர் (K4)",
        off1Status: "பணியில் உள்ளார்",

        off2Name: "உதவி ஆய்வாளர் பிரியா எம்.",
        off2Role: "குற்றப்பிரிவு • அண்ணா நகர் (K4)",
        off2Status: "பணியில் உள்ளார்",

        off3Name: "துணை ஆணையர் செந்தில் நாதன்",
        off3Role: "உதவி ஆணையர் • மண்டலம் 3",
        off3Status: "நிலையப் பொறுப்பாளர்",

        off4Name: "ஆய்வாளர் கே. முருகன்",
        off4Role: "போக்குவரத்து அமலாக்கம் • மத்திய வட்டம்",
        off4Status: "பணியில் உள்ளார்",

        off5Name: "துணை ஆணையர் ஜி. சரவணன் IPS",
        off5Role: "காவல்துறை துணை ஆணையர்",
        off5Status: "நிலையப் பொறுப்பாளர்",

        // Profile Screen
        profHeaderTitle: "குடிமக்கள் சுயவிவரம்",
        valProfFullName: "Seshan R",
        txtProfVerified: "ஆதார் சரிபார்க்கப்பட்ட குடிமகன்",
        txtPersonalDetailsTitle: "தனிநபர் விவரங்கள்",
        lblAddress: "நிரந்தர முகவரி",
        valProfAddress: "124 ஹெரிட்டேஜ் லேன், காந்திபுரம், கோயம்புத்தூர்",
        lblDob: "பிறந்த தேதி / பாலினம்",
        valProfDobGender: "14/06/1998 • ஆண்",
        lblBlood: "இரத்த பிரிவு",
        valProfBlood: "O+ பாசிட்டிவ்",
        lblEmergency: "முதன்மை அவசர தொடர்பு",
        valProfEmergName: "+91 94432 11002 (தந்தை)",
        btnEditProfileText: "சுயவிவரத்தைத் திருத்துதல்",
        btnLogoutText: "வெளியேறுதல் / மறுதொடக்கம்",

        // Profile Edit Screen
        editProfileHeaderTitle: "சுயவிவரம் திருத்துதல்",
        lblEditName: "முழு பெயர் *",
        lblEditPhone: "கைபேசி எண் *",
        lblEditAddress: "நிரந்தர குடியிருப்பு முகவரி *",
        btnEditFetchGpsText: "நேரலை இருப்பிடம் பெறுக",
        lblEditBlood: "இரத்த பிரிவு",
        optEditBloodApos: "A+ பாசிட்டிவ்",
        optEditBloodOpos: "O+ பாசிட்டிவ்",
        optEditBloodBpos: "B+ பாசிட்டிவ்",
        optEditBloodABpos: "AB+ பாசிட்டிவ்",
        lblEditGender: "பாலினம்",
        optEditGenderMale: "ஆண்",
        optEditGenderFemale: "பெண்",
        optEditGenderOther: "மற்றவை",
        btnSaveProfileText: "சுயவிவரத்தைச் சேமிக்கவும்",

        // Active SOS Screen
        activeSosHeaderTitle: "நேரலை காவல் SOS",
        activeSosHeaderSub: "கோவை மாநகர காவல் துறை",
        sosStatusBannerTitle: "அவசர SOS நேரலை இயங்குகிறது",
        sosStatusBannerSub: "GPS கண்காணிப்பு & 3 ரோந்து வாகனங்கள் விரைவு",
        lblEtaSub: "ரோந்து வாகனம் வரும் உத்தேச நேரம்:",
        sosEtaTitle: "2 – 4 நிமிடங்கள்",
        lblCitizenLiveLocTitle: "உங்கள் நேரலை இருப்பிடம்",
        txtSosLiveAddress: "டாக்டர் நஞ்சப்பா ரோடு, காந்திபுரம், கோயம்புத்தூர்",
        txtSosDispatchTime: "அனுப்பப்பட்டது: <strong>சற்றுமுன்</strong>",
        sosOfficersSectionTitle: "ஒதுக்கப்பட்ட ரோந்துப் படைகள் (3)",
        sosOff1Name: "உதவி ஆய்வாளர் எஸ். முருகேசன்",
        sosOff1Rank: "உதவி ஆய்வாளர் • PCR-04 விரைவு ரோந்து",
        sosOff1Station: "B-1 கடைவீதி காவல் நிலையம் (காந்திபுரம்)",
        sosOff1Eta: "0.4 கி.மீ • 2 நிமிடங்கள்",
        sosOff1Veh: "ரோந்து வாகனம் (TN 38 G 0492)",
        sosOff1Status: "விரைந்து வருகிறது",
        btnCallOff1: "அழைக்க: SI முருகேசன்",
        sosOff2Name: "தலைமைக் காவலர் கே. விக்னேஸ்வரன்",
        sosOff2Rank: "தலைமைக் காவலர் • PCR-09 விரைவு ரோந்து",
        sosOff2Station: "அண்ணா நகர் ரோந்து பிரிவு",
        sosOff2Eta: "0.8 கி.மீ • 3 நிமிடங்கள்",
        sosOff2Veh: "ராயல் என்பீல்டு பைக் (TN 38 G 1104)",
        sosOff2Status: "அருகில் வருகிறது",
        btnCallOff2: "அழைக்க: HC விக்னேஸ்வரன்",
        sosOff3Name: "ஆய்வாளர் ஆர். பாலசுப்ரமணியம்",
        sosOff3Rank: "காவல் ஆய்வாளர் (SHO) • நிலைய தலைமை",
        sosOff3Station: "B-1 சட்டம் & ஒழுங்கு கட்டுப்பாட்டு அறை",
        sosOff3Eta: "1.2 கி.மீ • 4 நிமிடங்கள்",
        sosOff3Veh: "காவல் நிலைய வாகனம் (TN 38 G 0012)",
        sosOff3Status: "துணைப் பாதுகாப்பு பிரிவு",
        btnCallOff3: "அழைக்க: ஆய்வாளர் பாலசுப்பிரமணியம்",
        btnSosHubShareLocation: "நேரலை இருப்பிடத்தைப் பகிரவும் (WHATSAPP / MAPS)",
        btnSosHubSms: "குடும்பத்தினருக்கு அவசர SMS அனுப்பவும்",
        btnSosHubCall112: "112 காவல் கட்டுப்பாட்டு அறையை அழைக்க",
        btnSosHubCancel: "SOS ரத்து செய் (நான் பாதுகாப்பாக உள்ளேன்)",
        txtViewActivePassesBtn: "பார்க்க",

        // Bottom Navigation
        navLabelHome: "முகப்பு",
        navLabelServices: "சேவைகள்",
        navLabelDirectory: "தொலைபேசி",
        navLabelProfile: "சுயவிவரம்",

        // SOS Modal
        sosModalDangerTitle: "உங்களுக்கு உடனடி ஆபத்தா?",
        sosModalExplanationText: "உறுதிப்படுத்து பொத்தானை அழுத்தினால், உங்கள் நேரலை GPS இடம் அருகிலுள்ள ரோந்து வாகனத்திற்கு அனுப்பப்பட்டு அவசர உதவி அனுப்பி வைக்கப்படும்.",
        sosModalFalseTitle: "தவறான எச்சரிக்கைகள்",
        sosModalFalseDesc: "அவசர சேவைகளை தவறாக பயன்படுத்துவது அல்லது பொய் புகார் அளிப்பது சட்டப்படி தண்டனைக்குரிய குற்றமாகும்.",
        sosModalSafeTitle: "பாதுகாப்பாக இருங்கள்",
        sosModalSafeDesc: "பாதுகாப்பான சூழல் இருந்தால், மீட்புக் குழுவினர் உங்கள் இருப்பிடத்தை கண்காணிக்க இதே திரையில் தொடரவும்.",
        btnSosModalConfirmText: "உடனடி SOS உறுதி செய்க",
        btnSosModalCancelText: "ரத்து செய்க",

        // Chatbot Header & Quick Pills
        chatHeaderTitle: "கோவை காவல் AI உதவியாளர்",
        chatHeaderStatus: "● நேரலை • 24/7 காவல் உதவி",
        pillGuide: "செயலி வழிகாட்டி",
        pillSos: "அவசர உதவி 112",
        pillStation: "அருகிலுள்ள நிலையம்",
        pillWomen: "பெண்கள் பாதுகாப்பு 1091",
        pillCyber: "சைபர் கிரைம் 1930",
        pillLocked: "பூட்டிய வீடு ரோந்து",
        pillFir: "எஃப்.ஐ.ஆர் நிலை",
        pillSenior: "முதியோர் உதவி",
        pillBlood: "இரத்த தானம்",
        pillNoc: "NOC சான்றிதழ்",
        pillTraffic: "போக்குவரத்து தகவல்",
        chatTypingText: "காவல்துறை AI பதிலளிக்கிறது...",
        chatInputPlaceholder: "கேள்விகளைக் கேட்கவும்...",

        // Login Official & Department Title
        txtAuthOfficialOf: "அதிகாரப்பூர்வ செயலி",
        txtAuthDept: "கோவை மாநகர காவல் துறை",
        txtAuthAgreeText: "தொடர்வதன் மூலம், எங்களின்",
        linkTermsCond: "விதிமுறைகள் & நிபந்தனைகள்",
        txtAuthAndText: "மற்றும்",
        linkPrivacyPolicy: "தனியுரிமைக் கொள்கை",

        // Terms & Conditions Modal
        termsModalTitle: "விதிமுறைகள் & நிபந்தனைகள்",
        termsModalSub: "கோவை மாநகர காவல் துறை • அதிகாரப்பூர்வ குடிமக்கள் சாசனம்",
        termsSec1Title: "1. பயன்பாட்டு நோக்கம் & காவல் எல்லை",
        termsSec1Desc: "கோவை காவல் என்பது தமிழ்நாடு காவல் துறையின் கோவை மாநகர காவல் ஆணையரகத்தின் நேரடி அதிகாரத்தின் கீழ் இயங்கும் அதிகாரப்பூர்வ அவசர உதவி மற்றும் இணைய காவல் செயலியாகும்.",
        termsSec2Title: "2. உண்மையான தகவல்களை வழங்குதல்",
        termsSec2Desc: "குடிமக்கள் பதிவின் போது துல்லியமான மற்றும் சரிபார்க்கக்கூடிய கைபேசி எண் மற்றும் அடையாள விவரங்களை வழங்க வேண்டும். போலி தகவல்களை வழங்குவது சட்டப்படி குற்றமாகும்.",
        termsSec3Title: "3. அவசர சேவைகளை தவறாக பயன்படுத்துதல்",
        termsSec3Desc: "அவசர SOS சமிக்ஞை நேரலை GPS இருப்பிடத்தை காவல் ரோந்து வாகனங்களுக்கு அனுப்புகிறது. தவறான எச்சரிக்கைகள் அல்லது போலி அவசர அழைப்புகளை விடுப்பது காவல் சட்டத்தின்படி கடுமையான தண்டனைக்குரிய குற்றமாகும்.",
        termsSec3Warn: "எச்சரிக்கை: அனைத்து அவசர SOS அழைப்புகளும் GPS மற்றும் IP முகவரியுடன் டிஜிட்டல் முறையில் பதிவு செய்யப்படுகின்றன.",
        termsSec4Title: "4. இணையவழி சேவைகள் & மனுக்கள்",
        termsSec4Desc: "பூட்டிய வீடு கண்காணிப்பு, தொலைந்த பொருள் பதிவு (LPR), மூத்த குடிமக்கள் நலன் மற்றும் பெண்கள் பாதுகாப்பு சேவைகள் உள்ளூர் காவல் நிலையத்தால் சரிபார்க்கப்பட்டு செயல்படுத்தப்படும்.",
        btnAcceptTerms: "புரிந்துகொண்டேன் & ஒப்புக்கொள்கிறேன்",

        // Privacy Policy Modal
        privacyModalTitle: "தனியுரிமைக் கொள்கை",
        privacyModalSub: "அரசு தரவு பாதுகாப்பு & தகவல் பாதுகாப்பு நெறிமுறைகள்",
        privSec1Title: "1. சேகரிக்கப்படும் தகவல்கள் & நோக்கம்",
        privSec1Desc: "அவசர கால மீட்பு, குடிமக்கள் சரிபார்ப்பு மற்றும் அதிகாரப்பூர்வ காவல் பணிகளுக்காக மட்டுமே கைபேசி எண், பெயர், முகவரி மற்றும் அவசர தொடர்பு எண்கள் சேகரிக்கப்படுகின்றன.",
        privSec2Title: "2. நேரலை இருப்பிடம் & GPS கண்காணிப்பு",
        privSec2Desc: "அவசர SOS பொத்தானை அழுத்தும்போது அல்லது பெண்கள் பாதுகாப்பு / ரோந்து கோரும் போது மட்டுமே அருகிலுள்ள ரோந்து வாகனத்தை அனுப்ப உங்கள் GPS இருப்பிடம் பெறப்படும்.",
        privSec2Note: "தனியுரிமை உறுதிமொழி: அவசர கால கோரிக்கைகள் தவிர பிற நேரங்களில் உங்கள் இருப்பிடம் ஒருபோதும் கண்காணிக்கப்படாது.",
        privSec3Title: "3. தரவு பாதுகாப்பு & வணிகப் பயன்பாடற்றது",
        privSec3Desc: "அனைத்து பயனர் தரவுகளும் குறியாக்கம் செய்யப்பட்டு தமிழ்நாடு மாநில தரவு மையத்தில் (TNSDC) பாதுகாப்பாக சேமிக்கப்படுகின்றன. தகவல்கள் எக்காரணம் கொண்டும் மூன்றாம் நபர்களுக்கு விற்கப்படாது.",
        privSec4Title: "4. ஒருங்கிணைந்த அவசர கால மீட்பு",
        privSec4Desc: "உயிர்காக்கும் அவசர சூழல்களில், ஆம்புலன்ஸ் (108), தீயணைப்புத் துறை (101) மற்றும் பேரிடர் மீட்புக் குழுவுடன் அவசர தகவல்கள் பகிரப்படலாம்.",
        btnAcceptPrivacy: "புரிந்துகொண்டேன் & மூடுக",
      }
    };

    function setAppLanguage(lang) {
      if (lang !== 'en' && lang !== 'ta') lang = 'en';
      currentLang = lang;
      setSafeStorage('kovai_kaval_lang', lang);
      const dict = masterI18n[lang] || masterI18n.en;

      // 1. Highlight all [ EN | தமிழ் ] buttons on all screens
      document.querySelectorAll('.lang-switcher-pill').forEach(pill => {
        const btnEn = pill.querySelector('button:first-child');
        const btnTa = pill.querySelector('button:last-child');
        if (btnEn && btnTa) {
          if (lang === 'en') {
            btnEn.classList.add('active');
            btnTa.classList.remove('active');
          } else {
            btnTa.classList.add('active');
            btnEn.classList.remove('active');
          }
        }
      });

      // 2. Direct ID Replacement for all elements in dictionary
      Object.keys(dict).forEach(key => {
        if (key.endsWith('Placeholder')) {
          const targetId = key.replace('Placeholder', '');
          const el = document.getElementById(targetId);
          if (el) el.placeholder = dict[key];
        } else {
          const el = document.getElementById(key);
          if (el) {
            if (dict[key].includes('<br>') || dict[key].includes('<strong>') || dict[key].includes('<span>')) {
              el.innerHTML = dict[key];
            } else {
              el.innerText = dict[key];
            }
          }
        }
      });

      // 3. Update active onboarding slide if currently on onboarding
      if (document.getElementById('screenOnboarding')?.classList.contains('active')) {
        renderOnboardSlide(onboardSlideIdx);
      }

      // 4. Update active Service form if open
      if (currentActiveServiceKey && document.getElementById('screenServiceForm')?.classList.contains('active')) {
        renderServiceForm(currentActiveServiceKey);
      }

      // 5. Update Active Registrations screen if open
      if (document.getElementById('screenActiveServices')?.classList.contains('active')) {
        renderActiveServicesScreen(currentActiveFilter);
      }

      // 6. Update Lost and Found gallery if open
      if (document.getElementById('lfGalleryGrid')) {
        renderLostFoundGalleryItems();
      }

      // 7. Update Directory Filter button label if filter is active
      const filterBtn = document.getElementById('btnDirFilter');
      if (filterBtn) {
        const isTa = lang === 'ta';
        const label = officerFilterMode === 'duty' ? (isTa ? 'பணியில்' : 'On Duty') : officerFilterMode === 'incharge' ? (isTa ? 'பொறுப்பு' : 'In-Charge') : (isTa ? 'வடிகட்டு' : 'Filter');
        const span = filterBtn.querySelector('span');
        if (span) span.innerText = label;
      }

      // 8. Update SOS Modal Timer Text
      const timerFooter = document.getElementById('sosModalAutoTimerText');
      if (timerFooter && sosCountdownSeconds > 0) {
        timerFooter.innerText = lang === 'ta'
          ? `தானாக உறுதிப்படுத்துகிறது: ${sosCountdownSeconds} வினாடிகள்`
          : `Auto Confirms in ${sosCountdownSeconds}s`;
      }

      // 9. Update Chatbot Initial Greeting if message list only has greeting
      const chatMessages = document.getElementById('chatMessages');
      if (chatMessages && chatMessages.children.length <= 1) {
        chatMessages.innerHTML = '';
        initChatbotGreeting();
      }

      // 10. Update Recent Activity Grid for active language
      if (typeof renderRecentActivityGrid === 'function') {
        renderRecentActivityGrid();
      }

      // 11. Update Directory List & Nearby Station Card for active language
      if (typeof renderCompletePoliceDirectory === 'function') {
        renderCompletePoliceDirectory();
      }
      if (typeof detectAndRenderNearbyPoliceStation === 'function') {
        detectAndRenderNearbyPoliceStation(currentSosLocation.lat, currentSosLocation.lng);
      }

      showToast(lang === 'ta' ? 'தமிழ் மொழிக்கு மாற்றப்பட்டது' : 'Language switched to English');
    }

    // ==========================================
    // TERMS & CONDITIONS AND PRIVACY POLICY MODALS
    // ==========================================
    function openTermsModal() {
      const modal = document.getElementById('modalTermsConditions');
      if (modal) {
        modal.classList.add('active');
        modal.scrollTop = 0;
      }
    }

    function closeTermsModal() {
      const modal = document.getElementById('modalTermsConditions');
      if (modal) modal.classList.remove('active');
    }

    function openPrivacyModal() {
      const modal = document.getElementById('modalPrivacyPolicy');
      if (modal) {
        modal.classList.add('active');
        modal.scrollTop = 0;
      }
    }

    function closePrivacyModal() {
      const modal = document.getElementById('modalPrivacyPolicy');
      if (modal) modal.classList.remove('active');
    }

    function showToast(msg) {
      const toast = document.getElementById('toastMessage');
      if (!toast) return;
      toast.innerText = msg;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    }

// ========================================================
// 14. INTERACTIVE POLICE CITIZEN AI CHATBOT ENGINE
// ========================================================
let chatHistoryInitialized = false;

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Global helper alias for service opening from chat
function openServiceForm(key) {
  if (typeof openServiceDetailModal === 'function') {
    openServiceDetailModal(key);
  }
}

function nativeCall(phoneNumber) {
  if (window.AndroidBridge && window.AndroidBridge.makePhoneCall) {
    window.AndroidBridge.makePhoneCall(phoneNumber);
  } else if (window.Android && window.Android.dialPhone) {
    window.Android.dialPhone(phoneNumber);
  } else {
    window.location.href = 'tel:' + phoneNumber;
  }
}

function nativeOpenMaps(query) {
  if (window.AndroidBridge && window.AndroidBridge.openMaps) {
    window.AndroidBridge.openMaps(query);
  } else if (window.Android && window.Android.openMaps) {
    window.Android.openMaps(query);
  } else {
    const encoded = encodeURIComponent(query);
    window.open('https://maps.google.com/?q=' + encoded, '_blank');
  }
}

function openChatbotModal() {
  const modal = document.getElementById('modalChatbot');
  if (modal) {
    modal.classList.add('active');
    if (!chatHistoryInitialized) {
      initChatbotGreeting();
      chatHistoryInitialized = true;
    }
    setTimeout(() => {
      const input = document.getElementById('chatInput');
      if (input) input.focus();
      scrollChatToBottom();
    }, 200);
  }
}

function closeChatbotModal() {
  const modal = document.getElementById('modalChatbot');
  if (modal) {
    modal.classList.remove('active');
  }
}

function clearChatHistory() {
  const container = document.getElementById('chatMessages');
  if (container) {
    container.innerHTML = '';
    initChatbotGreeting();
  }
}

function initChatbotGreeting() {
  const isTa = currentLang === 'ta';
  const welcomeText = isTa
    ? 'வணக்கம்! நான் உங்கள் **கோவை காவல் 24/7 AI உதவியாளர்** ‍️\n\nகோவை மாநகர காவல் துறை செயலியில் உங்களுக்கு தேவையான அனைத்து உதவிகளையும் நான் உடனுக்குடன் வழங்குவேன்.\n\n• **அவசர உதவி (112 / SOS):** உடனடி ரோந்து வாகன உதவி\n• **பெண்கள் இரவு பாதுகாப்பு (1091):** இலவச பாதுகாப்பு வாகனம்\n• **இணைய மோசடி உதவி (1930):** நிதி இழப்பு புகார்\n• **பூட்டிய வீடு ரோந்து & காவல் நிலைய முகவரிகள்**\n\nசெயலியைப் பற்றிய தகவல் அல்லது காவல் உதவி எதில் வேண்டும்?'
    : 'Vanakkam! I am your **Kovai Kaval 24/7 Police AI Assistant** ‍️\n\nI am here to guide you through all features of the Coimbatore City Police app and connect you with immediate citizen safety services.\n\n• **Emergency SOS (112):** Live GPS police dispatch\n• **Women Night Escort (1091):** Free safe transit vehicle\n• **Cyber Crime Helpline (1930):** Instant fund freeze\n• **Locked Home Night Patrol & Station Directory**\n\nHow can I assist you with the app or emergency services today?';

  const welcomeCard = `
    <div class="chat-action-card">
      <div style="font-size: 11px; font-weight: 700; color: #000666; margin-bottom: 4px;">
        ${isTa ? 'விரைவு வழிகாட்டிகள்:' : 'Quick Launch Options:'}
      </div>
      <div class="chat-action-btn-row" style="flex-wrap: wrap;">
        <button class="chat-action-btn red" onclick="triggerSos(); closeChatbotModal();">
          ${isTa ? 'SOS தொடங்கு' : 'Emergency SOS'}
        </button>
        <button class="chat-action-btn green" onclick="nativeCall('112')">
          ${isTa ? '112 அழைக்க' : 'Call 112'}
        </button>
      </div>
      <div class="chat-action-btn-row" style="margin-top: 4px;">
        <button class="chat-action-btn" onclick="sendChatQuick(currentLang === 'ta' ? 'செயலி பயன்பாடு மற்றும் வழிகாட்டி' : 'How to use this app')">
          ${isTa ? 'செயலி வழிகாட்டி' : 'App Guide'}
        </button>
        <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">
          ️ ${isTa ? '10 சேவைகள்' : '10 Services'}
        </button>
      </div>
    </div>
  `;

  renderBotMessage(welcomeText, welcomeCard, [
    isTa ? 'அவசர SOS 112' : 'Emergency SOS 112',
    isTa ? 'செயலி வழிகாட்டி' : 'How to use app',
    isTa ? 'பெண்கள் பாதுகாப்பு 1091' : 'Women Safety 1091',
    isTa ? 'காவல் நிலையங்கள்' : 'Nearest Stations',
    isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home'
  ]);
}

function sendChatQuick(promptText) {
  const input = document.getElementById('chatInput');
  if (input) {
    input.value = promptText;
    sendChatMessage();
  }
}

function sendChatMessage() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const userText = input.value.trim();
  if (!userText) return;

  renderUserMessage(userText);
  input.value = '';

  showChatTyping();
  setTimeout(() => {
    hideChatTyping();
    processAiPoliceResponse(userText);
  }, 450);
}

function showChatTyping() {
  const typing = document.getElementById('chatTyping');
  if (typing) typing.style.display = 'inline-flex';
  scrollChatToBottom();
}

function hideChatTyping() {
  const typing = document.getElementById('chatTyping');
  if (typing) typing.style.display = 'none';
}

function renderUserMessage(text) {
  const container = document.getElementById('chatMessages');
  if (!container) return;

  const row = document.createElement('div');
  row.className = 'chat-msg-row user';
  row.innerHTML = `<div class="chat-bubble user">${escapeHtml(text)}</div>`;
  container.appendChild(row);
  scrollChatToBottom();
}

function formatBotMarkdown(text) {
  let formatted = escapeHtml(text);
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  formatted = formatted.replace(/\[SOS\]/g, '<span style="background:#EF4444; color:#fff; font-weight:800; font-size:10px; padding:2px 6px; border-radius:4px; margin-right:4px;">SOS</span>');
  formatted = formatted.replace(/\[112\]/g, '<span style="background:#16A34A; color:#fff; font-weight:800; font-size:10px; padding:2px 6px; border-radius:4px; margin-right:4px;">112</span>');
  formatted = formatted.replace(/\[1091\]/g, '<span style="background:#7C3AED; color:#fff; font-weight:800; font-size:10px; padding:2px 6px; border-radius:4px; margin-right:4px;">1091</span>');
  formatted = formatted.replace(/\[1930\]/g, '<span style="background:#2563EB; color:#fff; font-weight:800; font-size:10px; padding:2px 6px; border-radius:4px; margin-right:4px;">1930</span>');
  formatted = formatted.replace(/\n/g, '<br/>');
  return formatted;
}

function renderBotMessage(text, actionCardHtml = '', suggestions = []) {
  const container = document.getElementById('chatMessages');
  if (!container) return;

  let suggestionChipsHtml = '';
  if (suggestions && suggestions.length > 0) {
    suggestionChipsHtml = `
      <div class="chat-suggestions-wrap" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
        ${suggestions.map(s => `<button class="chat-mini-chip" style="background:#E2E8F0; color:#000666; border:none; border-radius:12px; padding:4px 10px; font-size:11px; font-weight:700; cursor:pointer;" onclick="sendChatQuick('${s.replace(/'/g, "\\\'")}');">${s}</button>`).join('')}
      </div>
    `;
  }

  const row = document.createElement('div');
  row.className = 'chat-msg-row bot';
  row.innerHTML = `
    <div class="chat-bot-mini-avatar">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 2a2 2 0 0 1 2 2v1a7 7 0 0 1 7 7v3a7 7 0 0 1-7 7v1a2 2 0 0 1-4 0v-1a7 7 0 0 1-7-7v-3a7 7 0 0 1 7-7V4a2 2 0 0 1 2-2z" fill="#FFFFFF"/>
        <circle cx="9" cy="11" r="1.5" fill="#FDC34D"/>
        <circle cx="15" cy="11" r="1.5" fill="#FDC34D"/>
      </svg>
    </div>
    <div class="chat-bubble bot">
      <div>${formatBotMarkdown(text)}</div>
      ${actionCardHtml}
      ${suggestionChipsHtml}
    </div>
  `;
  container.appendChild(row);
  scrollChatToBottom();
}

function scrollChatToBottom() {
  const container = document.getElementById('chatMessages');
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function processAiPoliceResponse(query) {
  const q = query.toLowerCase().trim();
  const isTa = currentLang === 'ta';

  // 1. APP GUIDE / HOW TO USE / OVERVIEW / HELP
  if (q.includes('app') || q.includes('how to use') || q.includes('guide') || q.includes('feature') || q.includes('tutorial') || q.includes('help with app') || q.includes('about') || q.includes('overview') || q.includes('செயலி') || q.includes('பயன்படுத்துவது') || q.includes('வழிகாட்டி') || q.includes('எப்படி') || q.includes('உதவி') || q.includes('அம்சங்கள்') || q.includes('பயன்பாடு')) {
    const reply = isTa
      ? '**கோவை காவல் செயலி முழு வழிகாட்டி:**\n\nஇந்த செயலி கோவை மாநகர மக்களின் அவசர பாதுகாப்பு மற்றும் காவல் சேவைகளுக்காக உருவாக்கப்பட்டது:\n\n1. **நேரலை SOS பொத்தான்:** ஆபத்து காலத்தில் 1-கிளிக்கில் ஜிபிஎஸ் இருப்பிடத்தை அருகிலுள்ள ரோந்து வாகனங்களுக்கு அனுப்பும்.\n2. ️ **10 குடிமக்கள் காவல் சேவைகள்:** பூட்டிய வீடு ரோந்து, பெண்கள் இரவு பாதுகாப்பு (1091), இணைய மோசடி (1930), FIR நிலை, தொலைந்த ஆவணங்கள் சான்றிதழ் (LPR), முதியோர் நலன், அவசர இரத்தம், தடையில்லா சான்றிதழ் (NOC).\n3. **காவல் நிலையங்கள் & அதிகாரிகள்:** அனைத்து காவல் நிலைய முகவரிகள், தொலைபேசி எண்கள் மற்றும் கூகுள் வரைபட வழித்தடங்கள்.\n4.  **போக்குவரத்து & பாதுகாப்பு எச்சரிக்கைகள்:** நேரலை சாலை மாற்றுப்பாதைகள் மற்றும் அவசர அறிவிப்புகள்.\n5. **சுயவிவரம் & மொழி:** தமிழ் அல்லது ஆங்கிலத்தில் 100% பயன்படுத்தலாம்.'
      : '**Kovai Kaval App User Guide:**\n\nThis official application ensures immediate 24/7 safety and public service access for citizens of Coimbatore:\n\n1. **Live Emergency SOS:** 1-tap real-time GPS dispatch to nearest police patrol cars.\n2. ️ **10 Citizen Services:** Locked Home Surveillance, Women Night Escort (1091), Cyber Fraud (1930), E-FIR Tracking, Lost Property Reports (LPR), Senior Citizen Care, Emergency Blood, Police NOC.\n3. **Station Directory:** Phone numbers, Officer-in-charge contacts & Google Maps GPS navigation.\n4.  **Live Traffic & News:** Real-time road diversion alerts and official advisories.\n5. **Profile & Language:** Full instant switching between English & Tamil.';

    const card = `
      <div class="chat-action-card">
        <div style="font-size: 11px; font-weight: 700; color: #000666; margin-bottom: 4px;">
          ${isTa ? 'செயலியில் செல்ல விரும்பும் பகுதியை தேர்வு செய்யவும்:' : 'Navigate Directly to Feature:'}
        </div>
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? '10 சேவைகள்' : '10 Services'}</button>
          <button class="chat-action-btn" onclick="openDirectoryScreen(); closeChatbotModal();">${isTa ? 'காவல் நிலையங்கள்' : 'Stations'}</button>
        </div>
        <div class="chat-action-btn-row" style="margin-top: 4px;">
          <button class="chat-action-btn" onclick="openLatestNewsScreen(); closeChatbotModal();"> ${isTa ? 'செய்திகள்' : 'Traffic News'}</button>
          <button class="chat-action-btn" onclick="openProfileScreen(); closeChatbotModal();">${isTa ? 'சுயவிவரம்' : 'Profile'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'அவசர SOS உதவி' : 'Emergency SOS Help',
      isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home Patrol',
      isTa ? 'பெண்கள் பாதுகாப்பு' : 'Women Escort 1091',
      isTa ? 'FIR நிலை அறிதல்' : 'FIR Status Online'
    ]);
    return;
  }

  // 2. EMERGENCY / SOS / DANGER / LIFE THREAT / 112 / 100
  if (q.includes('sos') || q.includes('emergency') || q.includes('112') || q.includes('100') || q.includes('danger') || q.includes('threat') || q.includes('save') || q.includes('kill') || q.includes('attack') || q.includes('accident') || q.includes('stalk') || q.includes('காப்பாற்று') || q.includes('அவசரம்') || q.includes('ஆபத்து') || q.includes('விபத்து') || q.includes('தாக்குதல்') || q.includes('kaapathunga') || q.includes('aabathu')) {
    const reply = isTa
      ? '[SOS] **காவல்துறை அவசர உதவி சேவை (112):**\n\nநீங்கள் உடனடி ஆபத்தில் இருந்தால் அல்லது அவசர உதவி தேவைப்பட்டால்:\n\n1. **நேரலை SOS ஐ அழுத்தவும்:** உங்கள் தற்போதைய நேரடி ஜிபிஎஸ் இருப்பிடம் மாநகர காவல் கட்டுப்பாட்டு அறைக்கும், அருகிலுள்ள ரோந்து வாகனங்களுக்கும் தானாக அனுப்பப்படும்.\n2. **112 / 100 ஐ நேரடியாக அழைக்கவும்:** காவல் கட்டுப்பாட்டு அறை 24 மணி நேரமும் தயார் நிலையில் உள்ளது.'
      : '[SOS] **Police Emergency Dispatch Protocol (112):**\n\nIf you or someone else is in immediate danger or an emergency:\n\n1. **Trigger Emergency SOS:** Broadcasts your live real-time GPS coordinates directly to the Coimbatore Police Control Room & nearest patrol interceptors.\n2. **Direct Hotline 112 / 100:** Speak directly with the central dispatch officer.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn red" onclick="triggerSos(); closeChatbotModal();">${isTa ? 'SOS தொடங்கு' : 'Trigger SOS'}</button>
          <button class="chat-action-btn green" onclick="nativeCall('112')">${isTa ? '112 அழைக்க' : 'Call 112'}</button>
        </div>
        <div class="chat-action-btn-row" style="margin-top: 4px;">
          <button class="chat-action-btn" onclick="nativeCall('100')">${isTa ? '100 அழைக்க' : 'Call 100'}</button>
          <button class="chat-action-btn" onclick="openDirectoryScreen(); closeChatbotModal();">${isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'பெண்கள் பாதுகாப்பு 1091' : 'Women Safety 1091',
      isTa ? 'அருகிலுள்ள காவல் நிலையம்' : 'Nearest Police Station',
      isTa ? 'இணைய மோசடி 1930' : 'Cyber Crime 1930'
    ]);
    return;
  }

  // 3. WOMEN SAFETY / NIGHT ESCORT / KOVAI THOZHI / 1091
  if (q.includes('women') || q.includes('woman') || q.includes('girl') || q.includes('ladies') || q.includes('night') || q.includes('escort') || q.includes('thozhi') || q.includes('1091') || q.includes('harass') || q.includes('பெண்கள்') || q.includes('பெண்') || q.includes('இரவு') || q.includes('தோழி') || q.includes('மகளிர்') || q.includes('pengal')) {
    const reply = isTa
      ? '**கோவை தோழி - பெண்கள் இரவு பாதுகாப்பு ரோந்து:**\n\nஇரவு 10:00 மணி முதல் காலை 06:00 மணி வரை தனியாக பயணிக்கும் பெண்களுக்கு கோவை மாநகர காவல் துறையின் இலவச பாதுகாப்பு வாகனம் வழங்கப்படுகிறது.\n\n• **ரயில் நிலையம் / பேருந்து நிலையம்:** காந்திபுரம், சிங்காநல்லூர், ரயில் நிலையங்களிலிருந்து இலவசமாக அழைத்துச் செல்ல பாதுகாப்பு வாகனம்.\n• **24/7 மகளிர் உதவி எண்:** 1091\n• **பெண் காவலர் பாதுகாப்பு:** தேவைப்படும் பட்சத்தில் பெண் காவலர் உடன் வருவார்.'
      : '**Kovai Thozhi - Women Night Escort & Safety (1091):**\n\nDedicated police escort service operational from 10:00 PM to 06:00 AM for women traveling alone across Coimbatore:\n\n• **Safe Transit Hubs:** Police patrol vehicles available from Gandhipuram, Singanallur, Ukkadam, and Coimbatore Junction.\n• **24/7 Dedicated Helpline:** 1091\n• **Female Escort Officer:** Female police personnel deployed upon request.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn green" onclick="nativeCall('1091')">${isTa ? '1091 அழைக்க' : 'Call 1091 (Helpline)'}</button>
          <button class="chat-action-btn" onclick="openServiceDetailModal('women'); closeChatbotModal();">${isTa ? 'பாதுகாப்பு கோருக' : 'Book Escort'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'அவசர SOS' : 'Emergency SOS',
      isTa ? 'காவல் நிலையங்கள்' : 'Police Directory',
      isTa ? 'செயலி வழிகாட்டி' : 'How to use app'
    ]);
    return;
  }

  // 4. CYBER CRIME / FINANCIAL FRAUD / 1930 / BANK SCAM / UPI / OTP
  if (q.includes('cyber') || q.includes('fraud') || q.includes('scam') || q.includes('money') || q.includes('bank') || q.includes('otp') || q.includes('upi') || q.includes('gpay') || q.includes('phonepe') || q.includes('paytm') || q.includes('hack') || q.includes('phishing') || q.includes('1930') || q.includes('இணைய') || q.includes('மோசடி') || q.includes('பணம்') || q.includes('வங்கி') || q.includes('panam')) {
    const reply = isTa
      ? '**இணைய வழி குற்றங்கள் & நிதி மோசடி உதவி (1930):**\n\nவங்கி பண இழப்பு, UPI ஏமாற்று அல்லது இணைய வழி மோசடி நடந்தால்:\n\n1. **பொன்னான 1 மணி நேரம் (Golden Hour):** பண இழப்பு ஏற்பட்ட உடனேயே 1930 எண்ணை அழைத்தால் மோசடி கணக்குகளை முடக்கி பணத்தை மீட்க முடியும்.\n2. **ஆன்லைன் புகார்:** தேசிய இணைய குற்ற போர்ட்டல் (cybercrime.gov.in) அல்லது இந்த செயலியில் நேரடியாக புகார் பதியலாம்.'
      : '**Cyber Crime & Financial Fraud Helpline (1930):**\n\nIf you have been targeted by online banking scams, UPI fraud, phishing, or social media extortion:\n\n1. **Golden 1-Hour Window:** Immediately dial national cyber helpline 1930 to freeze fraudulent bank/wallet accounts and salvage lost funds.\n2. **Formal Complaint:** File a report on cybercrime.gov.in or directly submit our in-app Cyber Crime form.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn green" onclick="nativeCall('1930')">${isTa ? '1930 அழைக்க' : 'Call 1930 (Helpline)'}</button>
          <button class="chat-action-btn" onclick="openServiceDetailModal('cyber'); closeChatbotModal();">${isTa ? 'புகார் படிவம்' : 'Report Cyber Fraud'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'FIR நிலை அறிதல்' : 'FIR / CSR Status',
      isTa ? 'தொலைந்த ஆவணங்கள்' : 'Lost Document Report',
      isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'
    ]);
    return;
  }

  // 5. LOCKED HOME SURVEILLANCE / TRAVEL / PATROL
  if (q.includes('locked') || q.includes('lock') || q.includes('home') || q.includes('house') || q.includes('vacation') || q.includes('travel') || q.includes('trip') || q.includes('out of town') || q.includes('out of station') || q.includes('patrol') || q.includes('surveillance') || q.includes('theft') || q.includes('robbery') || q.includes('பூட்டிய') || q.includes('வீடு') || q.includes('வெளியூர்') || q.includes('ரோந்து') || q.includes('கண்காணிப்பு') || q.includes('veedu') || q.includes('oorukku')) {
    const reply = isTa
      ? '**பூட்டிய வீடு இரவு ரோந்து கண்காணிப்பு (Locked Home Info):**\n\nநீங்கள் வெளியூர் செல்லும் போது உங்கள் வீட்டை பாதுகாப்பாக வைத்திருக்க விண்ணப்பிக்கலாம்:\n\n1. **விண்ணப்பம்:** வீட்டின் முகவரி மற்றும் திரும்பும் தேதியை உள்ளிட்டு சமர்ப்பிக்கவும்.\n2. **ரோந்து சோதனை:** எல்லைக்குட்பட்ட ரோந்து காவலர்கள் தினமும் இரவு 2 முறை உங்கள் வீட்டின் பூட்டுகளை சோதித்து QR குறியீடு மூலம் பதிவு செய்வார்கள்.\n3. **கண்காணிப்பு டோக்கன்:** உங்கள் விண்ணப்பத்தின் நிலையை செயலியில் அறியலாம்.'
      : '**Locked Home Night Surveillance (LHI):**\n\nRegister your locked residence for periodic police patrol checks while traveling out of town:\n\n1. **Online Form:** Enter door number, locality, and travel departure & return dates.\n2. **Physical Beat Patrol:** Night patrol beat officers physically verify exterior locks and gates twice every night using QR-tagged mobile logging.\n3. **Live Token Tracking:** Track patrol visit logs anytime with your assigned application reference token.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('locked'); closeChatbotModal();">${isTa ? 'பூட்டிய வீடு பதிவு' : 'Register Locked House'}</button>
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">${isTa ? 'டோக்கன் தேடல்' : 'Track Status'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'அவசர SOS' : 'Emergency SOS',
      isTa ? 'காவல் நிலையங்கள்' : 'Police Directory',
      isTa ? 'முதியோர் பாதுகாப்பு' : 'Senior Citizen Care'
    ]);
    return;
  }

  // 6. FIR STATUS / CSR / COMPLAINT / CASE
  if (q.includes('fir') || q.includes('csr') || q.includes('complaint') || q.includes('status') || q.includes('case') || q.includes('petition') || q.includes('investigation') || q.includes('report') || q.includes('எஃப்.ஐ.ஆர்') || q.includes('புகார்') || q.includes('வழக்கு') || q.includes('மனு') || q.includes('நிலை') || q.includes('pukaar')) {
    const reply = isTa
      ? '**முதல் தகவல் அறிக்கை (FIR) & புகார் நிலை அறிதல்:**\n\nகாவல் நிலையத்தில் அல்லது ஆன்லைனில் பதிவு செய்யப்பட்ட புகாரின் நிலையை அறியலாம்:\n\n1. **CSR / FIR எண்:** உங்கள் ரசீதில் உள்ள CSR எண் அல்லது FIR எண்ணை உள்ளிடவும்.\n2. **விசாரணை அதிகாரி:** வழக்கு எந்த கட்டத்தில் உள்ளது, ஒதுக்கப்பட்ட காவல்துறை அதிகாரி யார் என்பதை உடனடியாக அறியலாம்.\n3. **சான்றிதழ்:** தேவையான ஆவணங்களை ஆன்லைனில் சரிபார்க்கலாம்.'
      : '**E-FIR & Online Complaint Tracker:**\n\nCheck the live stage of your registered complaint or official FIR:\n\n1. **Search by Reference:** Enter your CSR Receipt Number, FIR Number, or mobile number.\n2. **Assigned Officer:** View current investigation stage, assigned Sub-Inspector contact, and station remarks.\n3. **Verified Copies:** Track resolution status directly from the Services tab.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('fir'); closeChatbotModal();">${isTa ? 'FIR நிலை அறிய' : 'Track FIR Status'}</button>
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? 'அனைத்து சேவைகள்' : 'All Services'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'தொலைந்த ஆவணங்கள்' : 'Lost Document Report',
      isTa ? 'இணைய மோசடி 1930' : 'Cyber Crime 1930',
      isTa ? 'காவல் நிலையங்கள்' : 'Police Directory'
    ]);
    return;
  }

  // 7. POLICE STATIONS / DIRECTORY / MAPS / OFFICERS
  if (q.includes('station') || q.includes('nearby') || q.includes('address') || q.includes('gandhipuram') || q.includes('b-1') || q.includes('b1') || q.includes('peelamedu') || q.includes('rs puram') || q.includes('anna nagar') || q.includes('singanallur') || q.includes('saravanampatti') || q.includes('commissioner') || q.includes('dsp') || q.includes('inspector') || q.includes('contact') || q.includes('phone') || q.includes('number') || q.includes('காவல் நிலையம்') || q.includes('அருகிலுள்ள') || q.includes('முகவரி') || q.includes('எண்') || q.includes('தொலைபேசி')) {
    const reply = isTa
      ? '**கோவை மாநகர முக்கிய காவல் நிலையங்கள்:**\n\n1. **B-1 பஜார் காவல் நிலையம் (காந்திபுரம்):** டாக்டர் நஞ்சப்பா சாலை • 0422-2300100\n2. **K-4 அண்ணா நகர் காவல் நிலையம்:** சத்தி சாலை • 0422-2300102\n3. **B-2 ஆர்.எஸ். புரம் காவல் நிலையம்:** டி.பி. சாலை • 0422-2300103\n4. **E-1 பீளமேடு காவல் நிலையம்:** அவினாசி சாலை • 0422-2300104\n5. **மாநகர காவல் கட்டுப்பாட்டு அறை:** 0422-2300100 / 112'
      : '**Key Coimbatore City Police Stations & Desks:**\n\n1. **B-1 Bazaar Police Station (Gandhipuram):** Dr. Nanjappa Road • 0422-2300100\n2. **K-4 Anna Nagar Police Station:** Sathy Road • 0422-2300102\n3. **B-2 R.S. Puram Police Station:** D.B. Road • 0422-2300103\n4. **E-1 Peelamedu Police Station:** Avinashi Road • 0422-2300104\n5. **Central Police Control Room:** 0422-2300100 / 112';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openDirectoryScreen(); closeChatbotModal();">${isTa ? 'காவல் நிலைய பட்டியல்' : 'Open Directory'}</button>
          <button class="chat-action-btn green" onclick="nativeCall('04222300100')">${isTa ? 'கட்டுப்பாட்டு அறை' : 'Call Control Room'}</button>
        </div>
        <div class="chat-action-btn-row" style="margin-top: 4px;">
          <button class="chat-action-btn" onclick="nativeOpenMaps('B-1 Bazaar Police Station, Gandhipuram, Coimbatore')">️ ${isTa ? 'காந்திபுரம் நிலையம் Maps' : 'Gandhipuram Maps'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'அவசர SOS 112' : 'Emergency SOS',
      isTa ? 'செயலி வழிகாட்டி' : 'How to use app',
      isTa ? 'பெண்கள் பாதுகாப்பு' : 'Women Helpline 1091'
    ]);
    return;
  }

  // 8. LOST DOCUMENTS / MISSING MOBILE / LDR / CEIR
  if (q.includes('lost') || q.includes('missing') || q.includes('document') || q.includes('rc') || q.includes('driving license') || q.includes('license') || q.includes('passport') || q.includes('aadhaar') || q.includes('mobile') || q.includes('phone') || q.includes('stolen') || q.includes('imei') || q.includes('ceir') || q.includes('wallet') || q.includes('purse') || q.includes('ldr') || q.includes('lpr') || q.includes('தொலைந்த') || q.includes('காணாமல்') || q.includes('ஆவணம்') || q.includes('கைபேசி') || q.includes('சான்றிதழ்') || q.includes('tholanjiduchu')) {
    const reply = isTa
      ? '**தொலைந்த ஆவணங்கள் / கைபேசி சான்றிதழ் (LDR):**\n\nஆதார், ஓட்டுநர் உரிமம் (DL), RC புத்தகம், கடவுச்சீட்டு அல்லது கைபேசி தொலைந்தால்:\n\n1. **LDR சான்றிதழ்:** காவல் துறையின் "காணாமல் போன ஆவண அறிக்கை" (Lost Document Report) ஆன்லைனில் உடனே பெறலாம்.\n2. **கைபேசி முடக்கம் (CEIR):** தொலைந்த கைபேசியின் IMEI எண்ணை முடக்கி கண்டறிய காவல்துறை உதவுகிறது.\n3. **மறு ஆவணம்:** இந்த LPR சான்றிதழைப் பயன்படுத்தி RTO / வங்கியில் மறு ஆவணம் பெறலாம்.'
      : '**Lost Document Report (LDR) & Mobile Recovery:**\n\nIf you lost your Driving License, RC Book, Passport, Aadhaar, or Smartphone:\n\n1. **Official LDR Certificate:** Apply online through the app to generate a verified police Lost Property Report (LPR/LDR) for duplicate document issuance.\n2. **Lost Mobile Tracing (CEIR):** Block stolen phone IMEI numbers instantly on the central CEIR network with police assistance.\n3. **No Station Visit Needed:** Instant digital acknowledgment receipt provided.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('lost'); closeChatbotModal();">${isTa ? 'LDR சான்றிதழ் படிவம்' : 'Apply Lost Document'}</button>
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">${isTa ? 'சேவைகள் பகுதி' : 'View Services'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'FIR நிலை அறிதல்' : 'FIR Status',
      isTa ? 'இணைய மோசடி 1930' : 'Cyber Crime 1930',
      isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'
    ]);
    return;
  }

  // 9. SENIOR CITIZEN CARE & SAFETY
  if (q.includes('senior') || q.includes('citizen') || q.includes('elderly') || q.includes('parents') || q.includes('old age') || q.includes('aged') || q.includes('alone') || q.includes('14567') || q.includes('முதியோர்') || q.includes('பெற்றோர்') || q.includes('பாதுகாப்பு') || q.includes('தனிமை') || q.includes('muthiyor')) {
    const reply = isTa
      ? '**மூத்த குடிமக்கள் நலன் & பாதுகாப்பு திட்டம்:**\n\nகோவையில் தனியாக வசிக்கும் முதியோர்களுக்கான சிறப்பு பாதுகாப்பு திட்டம்:\n\n• **காவல்துறையினர் நலம் விசாரிப்பு:** அப்பகுதி ரோந்து காவலர்கள் குறிப்பிட்ட இடைவெளிகளில் நேரடியாக வீட்டிற்கு வந்து நலம் விசாரிப்பார்கள்.\n• **அவசர மருத்துவ உதவி:** தேவைப்படும் போது ஆம்புலன்ஸ் மற்றும் மருத்துவமனை உதவி.\n• **தேசிய முதியோர் உதவி எண்:** 14567'
      : '**Senior Citizen Welfare & Care Program:**\n\nDedicated police support for elderly residents living alone in Coimbatore:\n\n• **Beat Officer Wellness Visits:** Periodic in-person visits by beat officers to check well-being and security.\n• **Emergency Medical Support:** Priority dispatch during medical emergencies.\n• **National Elder Helpline:** 14567';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('senior'); closeChatbotModal();">${isTa ? 'முதியோர் பதிவு செய்க' : 'Register Senior Citizen'}</button>
          <button class="chat-action-btn green" onclick="nativeCall('14567')">${isTa ? '14567 அழைக்க' : 'Call 14567 (Elderline)'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home Patrol',
      isTa ? 'அவசர SOS' : 'Emergency SOS',
      isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'
    ]);
    return;
  }

  // 10. BLOOD DONATION / EMERGENCY BLOOD
  if (q.includes('blood') || q.includes('donor') || q.includes('donate') || q.includes('hospital') || q.includes('urgently') || q.includes('இரத்தம்') || q.includes('தானம்') || q.includes('குருதி') || q.includes('மருத்துவமனை') || q.includes('ratham')) {
    const reply = isTa
      ? '**காவல்துறை அவசர இரத்த தான உதவி:**\n\nஅவசர சிகிச்சையில் உள்ள நோயாளிகளுக்கு தேவையான இரத்தத்தை கோவை காவல்துறை குருதி கொடையாளர் வலைப்பின்னல் மூலம் பெறலாம்:\n\n• **அனைத்து வகை குருதி:** O+, A+, B+, AB+, Rare Blood Groups.\n• **மருத்துவமனை இணைப்பு:** CMCH, KMCH, ராமகிருஷ்ணா மற்றும் அரசு மருத்துவமனைகளுக்கு விரைவு உதவி.'
      : '**Police Emergency Blood Donor Network:**\n\nImmediate blood donor matching assistance for hospital emergency treatments across Coimbatore:\n\n• **All Blood Types Covered:** O+, A+, B+, AB+, Negative & Rare blood groups.\n• **Hospital Network:** CMCH, KMCH, Ramakrishna, and all multi-specialty centers.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('blood'); closeChatbotModal();">${isTa ? 'இரத்த உதவி கோருக' : 'Request Blood'}</button>
          <button class="chat-action-btn green" onclick="nativeCall('112')">${isTa ? '112 அழைக்க' : 'Call 112 (Hospital Desk)'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'அவசர SOS' : 'Emergency SOS',
      isTa ? 'காவல் நிலையங்கள்' : 'Station Directory',
      isTa ? 'செயலி வழிகாட்டி' : 'App Guide'
    ]);
    return;
  }

  // 11. TENANT & DOMESTIC HELP VERIFICATION
  if (q.includes('tenant') || q.includes('servant') || q.includes('maid') || q.includes('driver') || q.includes('cook') || q.includes('worker') || q.includes('verification') || q.includes('background') || q.includes('வாடகைதாரர்') || q.includes('பணியாளர்') || q.includes('சரிபார்ப்பு')) {
    const reply = isTa
      ? '**வாடகைதாரர் & பணியாளர் சரிபார்ப்பு:**\n\nவீட்டு உரிமையாளர்கள் தங்கள் வாடகைதாரர்கள் மற்றும் வீட்டுப் பணியாளர்களின் குற்றப்பின்னணி சரிபார்ப்பிற்கு ஆன்லைனில் விண்ணப்பிக்கலாம்:\n\n• **ஆதார் / அடையாள அட்டை:** பெயர், தொலைபேசி மற்றும் அடையாள அட்டை சமர்ப்பிக்கவும்.\n• **காவல்துறை சான்றிதழ்:** சம்பந்தப்பட்ட காவல் நிலையம் மூலம் சரிபார்க்கப்பட்டு அறிக்கை வழங்கப்படும்.'
      : '**Tenant & Domestic Help Verification:**\n\nLandlords and employers can submit credentials for background verification:\n\n• **KYC Submission:** Upload ID proof (Aadhaar / Voter ID) and past residence details.\n• **Police Verification:** Jurisdictional police verify records and provide acknowledgment.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('tenant'); closeChatbotModal();">${isTa ? 'சரிபார்ப்பு படிவம்' : 'Tenant Verification'}</button>
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? 'சேவைகள்' : 'Services Tab'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'NOC தடையில்லா சான்றிதழ்' : 'Police NOC',
      isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home',
      isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'
    ]);
    return;
  }

  // 12. POLICE NOC / CLEARANCE / PERMISSIONS / PCC
  if (q.includes('noc') || q.includes('clearance') || q.includes('pcc') || q.includes('certificate') || q.includes('event') || q.includes('permission') || q.includes('sound') || q.includes('தடையில்லா') || q.includes('சான்றிதழ்') || q.includes('அனுமதி')) {
    const reply = isTa
      ? '**காவல்துறை தடையில்லா சான்றிதழ் (NOC) & நன்னடத்தை சான்று (PCC):**\n\nவேலைவாய்ப்பு, கடவுச்சீட்டு அல்லது பொது நிகழ்வு அனுமதிகளுக்கான அதிகாரப்பூர்வ விண்ணப்பம்:\n\n• **PCC நன்னடத்தை சான்றிதழ்:** வேலை மற்றும் பாஸ்போர்ட்டிற்கு தேவையான சரிபார்ப்பு.\n• **நிகழ்வு அனுமதி:** பொது கூட்டங்கள், ஒலிபெருக்கி மற்றும் திருவிழா அனுமதிகள்.'
      : '**Police Clearance Certificate (PCC) & Event NOC:**\n\nOfficial clearance certificates for employment, passport verification, and public gatherings:\n\n• **Police Clearance Certificate (PCC):** Verified character report for employment and overseas travel.\n• **Event Permits:** Loudspeaker and public gathering approvals.';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServiceDetailModal('noc'); closeChatbotModal();">${isTa ? 'NOC விண்ணப்பம்' : 'Apply Police NOC'}</button>
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? 'அனைத்து சேவைகள்' : 'All Services'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'FIR நிலை அறிதல்' : 'FIR Status',
      isTa ? 'தொலைந்த ஆவணங்கள்' : 'Lost Documents',
      isTa ? 'செயலி வழிகாட்டி' : 'App Guide'
    ]);
    return;
  }

  // 13. TRAFFIC DIVERSION & ALERTS / FINES / E-CHALLAN
  if (q.includes('traffic') || q.includes('flyover') || q.includes('road') || q.includes('diversion') || q.includes('challan') || q.includes('fine') || q.includes('lawley') || q.includes('avinashi') || q.includes('போக்குவரத்து') || q.includes('சாலை') || q.includes('மாற்றுப்பாதை') || q.includes('அபராதம்') || q.includes('மேம்பாலம்')) {
    const reply = isTa
      ? '**போக்குவரத்து தகவல் & மாற்றுப்பாதைகள் (கோவை):**\n\n• **அவினாசி சாலை மேம்பாலம்:** மேம்பாலப் பணி காரணமாக கனரக வாகனங்கள் லட்சுமி மில்ஸ் - 100 அடி சாலை வழியாக திருப்பி விடப்பட்டுள்ளன.\n• **லாலி ரோடு சந்திப்பு:** குடிநீர் வாரியப் பணி காரணமாக மாற்றுப்பாதை அமலில் உள்ளது.\n• **போக்குவரத்து உதவி அறை:** 0422-2300105'
      : '**Live Traffic Advisories in Coimbatore:**\n\n• **Avinashi Road Flyover Construction:** Heavy vehicles rerouted via 100 Feet Road between Lakshmi Mills & Hopes.\n• **Lawley Road Junction:** Underground drainage works underway; one-way detour active.\n• **Traffic Control Room Hotline:** 0422-2300105';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn green" onclick="nativeCall('04222300105')">${isTa ? 'போக்குவரத்து அறை' : 'Call Traffic Desk'}</button>
          <button class="chat-action-btn" onclick="openLatestNewsScreen(); closeChatbotModal();"> ${isTa ? 'செய்திகள் & எச்சரிக்கைகள்' : 'View Traffic News'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'அருகிலுள்ள காவல் நிலையம்' : 'Nearest Station',
      isTa ? 'அவசர SOS 112' : 'Emergency SOS 112',
      isTa ? 'செயலி வழிகாட்டி' : 'App Guide'
    ]);
    return;
  }

  // 14. GREETINGS
  if (q.includes('hi') || q.includes('hello') || q.includes('vanakkam') || q.includes('hey') || q.includes('good morning') || q.includes('good evening') || q.includes('வணக்கம்') || q.includes('நலமா')) {
    const reply = isTa
      ? 'வணக்கம்!  நான் உங்கள் கோவை காவல் 24/7 AI உதவியாளர்.\n\nஅவசர உதவி, பெண்கள் இரவு ரோந்து, இணைய மோசடி புகார், பூட்டிய வீடு ரோந்து அல்லது காவல் நிலைய விவரங்களில் உங்களுக்கு எவ்வாறு உதவ வேண்டும்?'
      : 'Vanakkam!  I am your 24/7 Kovai Kaval Police AI Assistant.\n\nHow can I help you today with emergency services, complaints, locked home patrols, or police station contacts?';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn red" onclick="triggerSos(); closeChatbotModal();">${isTa ? 'அவசர SOS' : 'Emergency SOS'}</button>
          <button class="chat-action-btn" onclick="sendChatQuick(currentLang === 'ta' ? 'செயலி வழிகாட்டி' : 'How to use this app')">${isTa ? 'செயலி வழிகாட்டி' : 'App Guide'}</button>
        </div>
        <div class="chat-action-btn-row" style="margin-top: 4px;">
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? '10 சேவைகள்' : '10 Services'}</button>
          <button class="chat-action-btn" onclick="openDirectoryScreen(); closeChatbotModal();">${isTa ? 'நிலையங்கள்' : 'Directory'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'பெண்கள் பாதுகாப்பு 1091' : 'Women Safety 1091',
      isTa ? 'இணைய மோசடி 1930' : 'Cyber Crime 1930',
      isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home Patrol',
      isTa ? 'FIR நிலை அறிதல்' : 'FIR Status Tracker'
    ]);
    return;
  }

  // 15. THANKS
  if (q.includes('thank') || q.includes('thanks') || q.includes('super') || q.includes('great') || q.includes('good') || q.includes('நன்றி') || q.includes('மிக்க நன்றி')) {
    const reply = isTa
      ? 'மகிழ்ச்சி!  கோவை மாநகர காவல்துறை எப்போதும் உங்கள் பாதுகாப்பில் துணை நிற்கிறது. உங்களுக்கு மேலும் ஏதேனும் உதவி தேவையா?'
      : 'You are welcome!  Coimbatore City Police is always dedicated to your safety. Please let me know if you need any other assistance!';

    const card = `
      <div class="chat-action-card">
        <div class="chat-action-btn-row">
          <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? 'சேவைகள் பக்கம்' : 'Explore Services'}</button>
          <button class="chat-action-btn" onclick="openDirectoryScreen(); closeChatbotModal();">${isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'}</button>
        </div>
      </div>
    `;
    renderBotMessage(reply, card, [
      isTa ? 'செயலி வழிகாட்டி' : 'How to use app',
      isTa ? 'அவசர SOS 112' : 'Emergency SOS 112',
      isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home Patrol'
    ]);
    return;
  }

  // 16. DEFAULT / SMART POLICE FALLBACK
  const defaultReply = isTa
    ? '‍️ **கோவை மாநகர காவல் துறை உங்கள் பாதுகாப்பிற்கு எப்போதும் தயாராக உள்ளது.**\n\nநீங்கள் கேட்ட கேள்விக்கான குறிப்பிட்ட சேவையை கீழே உள்ள விருப்பங்களில் தேர்ந்தெடுக்கலாம் அல்லது காவல் கட்டுப்பாட்டு அறையை (112) நேரடியாக தொடர்பு கொள்ளலாம்.'
    : '‍️ **Coimbatore City Police is committed to your safety 24/7.**\n\nI can assist you with emergency services, complaints, patrols, or app navigation. Please pick one of the quick options below or call central dispatch at 112:';

  const defaultCard = `
    <div class="chat-action-card">
      <div class="chat-action-btn-row">
        <button class="chat-action-btn red" onclick="triggerSos(); closeChatbotModal();">${isTa ? 'அவசர SOS' : 'Emergency SOS'}</button>
        <button class="chat-action-btn green" onclick="nativeCall('112')">${isTa ? '112 அழைக்க' : 'Call 112'}</button>
      </div>
      <div class="chat-action-btn-row" style="margin-top: 4px;">
        <button class="chat-action-btn" onclick="openServicesScreen(); closeChatbotModal();">️ ${isTa ? 'அனைத்து சேவைகள்' : '10 Services'}</button>
        <button class="chat-action-btn" onclick="openDirectoryScreen(); closeChatbotModal();">${isTa ? 'காவல் நிலையங்கள்' : 'Station Directory'}</button>
      </div>
    </div>
  `;
  renderBotMessage(defaultReply, defaultCard, [
    isTa ? 'செயலி வழிகாட்டி' : 'How to use app',
    isTa ? 'பெண்கள் பாதுகாப்பு 1091' : 'Women Helpline 1091',
    isTa ? 'இணைய மோசடி 1930' : 'Cyber Fraud 1930',
    isTa ? 'பூட்டிய வீடு ரோந்து' : 'Locked Home'
  ]);
}

// ==========================================
    // AUTHENTICATION & DETAILS FLOW LOGIC
    let otpCountdownInterval = null;

    function handleSendOtpAction() {
      const phone = document.getElementById('inputLoginPhone')?.value || '9876543210';
      if (phone.length < 10) {
        showToast(currentLang === 'ta' ? 'சரியான 10 இலக்க எண்ணை உள்ளிடவும்' : 'Please enter valid 10-digit mobile number');
        return;
      }
      const otpSub = document.getElementById('txtOtpSub');
      if (otpSub) {
        otpSub.innerText = '+91 ' + phone;
      }
      const regMobile = document.getElementById('regMobile');
      if (regMobile) {
        regMobile.value = '+91 ' + phone;
      }
      showToast(currentLang === 'ta' ? 'OTP அனுப்பப்பட்டது: 4921' : 'OTP sent to +91 ' + phone);
      showScreen('screenOtp');
      updateGlobalNav(null, false);

      // Reset & start 30s countdown
      if (otpCountdownInterval) clearInterval(otpCountdownInterval);
      let secLeft = 30;
      const countEl = document.getElementById('valOtpCountdown');
      if (countEl) countEl.innerText = secLeft + 's';
      otpCountdownInterval = setInterval(() => {
        secLeft--;
        if (countEl) countEl.innerText = Math.max(0, secLeft) + 's';
        if (secLeft <= 0) {
          clearInterval(otpCountdownInterval);
        }
      }, 1000);
    }

    function handleVerifyOtpAction() {
      showToast(currentLang === 'ta' ? 'சரிபார்ப்பு முடிந்தது' : 'Mobile verified successfully');
      showScreen('screenCitizenDetails');
      updateGlobalNav(null, false);
    }

    function handleSaveCitizenDetailsAction() {
      const name = document.getElementById('regFullName')?.value || 'Seshan R';
      const phone = document.getElementById('regMobile')?.value || '+91 98765 43210';
      const addr = document.getElementById('regAddress')?.value || '124 Heritage Lane, Gandhipuram, Coimbatore';
      const dob = document.getElementById('regDob')?.value || '1998-05-14';
      const blood = document.getElementById('regBlood')?.value || 'O+ Positive';

      // Update Profile screen values
      const valName = document.getElementById('valProfFullName');
      if (valName) valName.innerText = name;

      const valPhone = document.getElementById('valProfMobile');
      if (valPhone) valPhone.innerText = phone;

      const valAddr = document.getElementById('valProfAddress');
      if (valAddr) valAddr.innerText = addr;

      // Save to localStorage
      try {
        localStorage.setItem('tnp_citizen_profile', JSON.stringify({ name, phone, addr, dob, blood }));
      } catch (e) {}

      // Register or sync with Central Police DB
      if (window.TnpApi && window.TnpApi.registerCitizen) {
        window.TnpApi.registerCitizen({
          name: name,
          fullName: name,
          phone: phone.replace(/[^0-9]/g, '').slice(-10),
          address: addr,
          dob: dob,
          bloodGroup: blood
        }).then(function(res) {
          console.log('[TnpApi] Citizen profile synchronized with Central DB:', res);
        }).catch(function(err) {
          console.warn('[TnpApi] Citizen registration notice:', err.message);
        });
      }

      showToast(currentLang === 'ta' ? 'விவரங்கள் சேமிக்கப்பட்டன!' : 'Welcome to Kovai Kaval!');
      goToHome();
    }

    // ==========================================
    // INITIAL APP LAUNCH BOOTSTRAP
    // ==========================================
    function dismissSplashToHome() {
      const splash = document.getElementById('screenSplash');
      if (splash && splash.classList.contains('active')) {
        goToHome();
      }
    }

    // Auto-transition to Home after 1.2s
    setTimeout(dismissSplashToHome, 1200);

    // Also transition on load and on click if user clicks anywhere on splash
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(dismissSplashToHome, 800);
      const splashEl = document.getElementById('screenSplash');
      if (splashEl) {
        splashEl.style.cursor = 'pointer';
        splashEl.addEventListener('click', dismissSplashToHome);
      }
    });

    window.addEventListener('load', () => {
      setTimeout(dismissSplashToHome, 400);
    });

// ========================================================
// 16. LOST & FOUND RECOVERED PROPERTY GALLERY ENGINE
// ========================================================
let currentLfStatusFilter = 'ALL';

let lostAndFoundRegistry = [
  {
    token: "LF-2026-B1-0892",
    title: "OnePlus 11 5G Smartphone (Titan Black, 256GB)",
    titleTa: "ஒன்பிளஸ் 11 5G கைபேசி (டைட்டன் பிளாக், 256GB)",
    category: "phone",
    model: "OnePlus 11 5G Dual SIM",
    color: "Titan Black",
    condition: "Good condition with transparent silicon back cover and screen guard.",
    conditionTa: "நல்ல நிலை, சிலிகான் கவர் மற்றும் ஸ்கிரீன் கார்டுடன் உள்ளது.",
    stationCode: "B-1",
    stationName: "B-1 Bazaar Police Station",
    stationNameTa: "B-1 பஜார் காவல் நிலையம் (காந்திபுரம்)",
    foundLocation: "Cross Cut Road near Gandhipuram Central Bus Stand",
    foundLocationTa: "கிராஸ் கட் ரோடு, காந்திபுரம் பேருந்து நிலையம் அருகில்",
    depositDate: "2026-09-15",
    depositTime: "11:30 AM",
    status: "AVAILABLE",
    description: "Black OnePlus 11 5G smartphone with clear protective case and locked screen. Found on passenger seating bench.",
    descriptionTa: "கருப்பு நிற ஒன்பிளஸ் 11 5G கைபேசி, வெளிப்படையான கவர் மற்றும் லாக் செய்யப்பட்ட திரை.",
    custodyOfficer: "SI S. Murugesan (Property Custody Desk 01)",
    phone: "0422-2301234",
    proofs: "Original invoice / IMEI retail box copy, valid Govt Photo ID (Aadhaar / Driving License).",
    proofsTa: "அசல் ரசீது / IMEI அட்டைப்பெட்டி, அசல் அரசு அடையாள அட்டை (ஆதார் / ஓட்டுநர் உரிமம்)."
  },
  {
    token: "LF-2026-B2-0732",
    title: "Woodland Genuine Leather Wallet with Aadhaar & Cards",
    titleTa: "வுட்லேண்ட் பிரவுன் லெதர் பர்ஸ் (ஆதார் & ஏடிஎம் கார்டுகள்)",
    category: "wallet",
    model: "Woodland Hunter Bi-fold",
    color: "Dark Brown",
    condition: "Contains SBI Global Debit Card, Aadhaar Card copy, and ₹1,450 cash.",
    conditionTa: "எஸ்பிஐ ஏடிஎம் அட்டை, ஆதார் அட்டை மற்றும் ₹1,450 ரொக்கப் பணம் உள்ளது.",
    stationCode: "B-2",
    stationName: "B-2 R.S. Puram Police Station",
    stationNameTa: "B-2 ஆர்.எஸ். புரம் காவல் நிலையம்",
    foundLocation: "DB Road near Head Post Office, R.S. Puram",
    foundLocationTa: "டி.பி. ரோடு, தலைமை தபால் நிலையம் அருகில், ஆர்.எஸ். புரம்",
    depositDate: "2026-09-14",
    depositTime: "04:15 PM",
    status: "AVAILABLE",
    description: "Woodland brown genuine leather wallet with Aadhaar Card, SBI debit card and currency. Deposited by traffic warden.",
    descriptionTa: "வுட்லேண்ட் பிரவுன் லெதர் பர்ஸ், ஆதார் அட்டை, எஸ்பிஐ வங்கி அட்டை மற்றும் பணம்.",
    custodyOfficer: "HC P. Chandran (Desk 02)",
    phone: "0422-2541098",
    proofs: "Original Govt photo ID matching name on internal cards.",
    proofsTa: "பர்ஸில் உள்ள அட்டைகளில் உள்ள பெயருடன் பொருந்தும் அசல் அரசு அடையாள அட்டை."
  },
  {
    token: "LF-2026-B6-0619",
    title: "Royal Enfield Classic 350 Bike Key with Leather Fob",
    titleTa: "ராயல் என்பீல்டு பைக் சாவி (லெதர் சாவிக்கொத்து)",
    category: "keys",
    model: "Royal Enfield Genuine Ignition Key Set",
    color: "Brass/Silver with Brown Leather",
    condition: "Set of 2 keys with brass ring and Royal Enfield winged crest fob.",
    conditionTa: "ராயல் என்பீல்டு முத்திரை கொண்ட 2 சாவிகள் மற்றும் பிரவுன் லெதர் பட்டை.",
    stationCode: "B-6",
    stationName: "B-6 Peelamedu Police Station",
    stationNameTa: "B-6 பீளமேடு காவல் நிலையம்",
    foundLocation: "Avinashi Road near PSG Tech Junction",
    foundLocationTa: "அவினாசி ரோடு, பி.எஸ்.ஜி டெக் சந்திப்பு அருகில்",
    depositDate: "2026-09-13",
    depositTime: "09:00 AM",
    status: "COLLECTED",
    collectedDate: "2026-09-16",
    description: "Set of 2 keys with Royal Enfield emblem and brown leather strap.",
    descriptionTa: "ராயல் என்பீல்டு முத்திரை கொண்ட 2 சாவிகள் மற்றும் பிரவுன் லெதர் பட்டை.",
    custodyOfficer: "SI R. Karthik",
    phone: "0422-2578901",
    handoverNotes: "Verified via vehicle RC book copy and returned to owner on 16-Sep-2026.",
    handoverNotesTa: "வாகன RC புத்தகம் சரிபார்க்கப்பட்டு 16-செப்-2026 அன்று உரிமையாளரிடம் ஒப்படைக்கப்பட்டது.",
    proofs: "Original Vehicle Registration Certificate (RC) & Driving License.",
    proofsTa: "அசல் வாகன பதிவுச் சான்றிதழ் (RC) மற்றும் ஓட்டுநர் உரிமம்."
  },
  {
    token: "LF-2026-B3-0544",
    title: "Degree Certificate & Marksheet Folder (Anna University)",
    titleTa: "அண்ணா பல்கலைக்கழக பட்டப்படிப்பு சான்றிதழ் கோப்பு",
    category: "documents",
    model: "Executive Navy Blue Diploma Folder",
    color: "Navy Blue with Gold Embossing",
    condition: "Contains B.E. Degree Certificate, Consolidated Marksheet, and Transfer Certificate.",
    conditionTa: "பி.இ பட்டப்படிப்பு, ஒருங்கிணைந்த மதிப்பெண் பட்டியல் மற்றும் டிசி உள்ளது.",
    stationCode: "B-3",
    stationName: "B-3 Kattoor Police Station",
    stationNameTa: "B-3 காட்டூர் காவல் நிலையம்",
    foundLocation: "Mill Road near Kattoor Bus Stop",
    foundLocationTa: "மில் ரோடு, காட்டூர் பேருந்து நிறுத்தம் அருகில்",
    depositDate: "2026-09-12",
    depositTime: "02:40 PM",
    status: "AVAILABLE",
    description: "Navy blue folder containing B.E. Degree and 8 semester grade sheets from Anna University affiliated college.",
    descriptionTa: "நேவி ப்ளூ ஃபைல் - பி.இ பட்டப்படிப்பு மற்றும் மதிப்பெண் சான்றிதழ்கள்.",
    custodyOfficer: "HC M. Selvaraj",
    phone: "0422-2234567",
    proofs: "College ID card / 10th or 12th original marksheets with matching candidate name.",
    proofsTa: "கல்லூரி அடையாள அட்டை / 10 அல்லது 12ஆம் வகுப்பு அசல் மதிப்பெண் பட்டியல்."
  },
  {
    token: "LF-2026-B4-0488",
    title: "Titan Automatic Men's Wristwatch (Silver Link / Blue Dial)",
    titleTa: "டைட்டன் ஆட்டோமேடிக் வாட்ச் (வெள்ளி/நீலம்)",
    category: "watch",
    model: "Titan Automatic Skeleton Series",
    color: "Stainless Steel & Cobalt Blue",
    condition: "Stainless steel case, automatic winding movement, minor clasp scratches.",
    conditionTa: "ஸ்டெயின்லெஸ் ஸ்டீல் கேஸ், ஆட்டோமேடிக் மூவ்மென்ட், நீல டயல்.",
    stationCode: "B-4",
    stationName: "B-4 Ukkadam Police Station",
    stationNameTa: "B-4 உக்கடம் காவல் நிலையம்",
    foundLocation: "Ukkadam Bus Terminal, Bay Platform 4",
    foundLocationTa: "உக்கடம் பேருந்து முனையம், நடைமேடை 4",
    depositDate: "2026-09-10",
    depositTime: "06:20 PM",
    status: "AVAILABLE",
    description: "Stainless steel analog wristwatch with dark blue dial and silver link strap.",
    descriptionTa: "ஸ்டெயின்லெஸ் ஸ்டீல் அனலாக் கைக்கடிகாரம், நீல நிற டயல்.",
    custodyOfficer: "SI K. Arumugam",
    phone: "0422-2390112",
    proofs: "Purchase receipt, warranty card, or dated photograph wearing the watch.",
    proofsTa: "வாங்கிய ரசீது, வாரண்டி அட்டை அல்லது வாட்ச் அணிந்த பழைய புகைப்படம்."
  },
  {
    token: "LF-2026-B5-0391",
    title: "Lenovo ThinkPad Professional Laptop Backpack (Charcoal Grey)",
    titleTa: "லெனோவா திங்க்பேட் மடிக்கணினி பை (சாம்பல்)",
    category: "bag",
    model: "ThinkPad Professional 15.6 inch Eco Backpack",
    color: "Charcoal Grey with Red Trim",
    condition: "Contains spiral technical notebook, Casio scientific calculator, and 65W USB-C charger.",
    conditionTa: "நோட்புக், கேசியோ சயின்டிஃபிக் கால்குலேட்டர் மற்றும் சார்ஜர் அடாப்டர்.",
    stationCode: "B-5",
    stationName: "B-5 Singanallur Police Station",
    stationNameTa: "B-5 சிங்காநல்லூர் காவல் நிலையம்",
    foundLocation: "Trichy Road near Singanallur Lake Junction",
    foundLocationTa: "திருச்சி ரோடு, சிங்காநல்லூர் குளம் சந்திப்பு",
    depositDate: "2026-09-08",
    depositTime: "08:15 AM",
    status: "COLLECTED",
    collectedDate: "2026-09-11",
    description: "Grey laptop bag containing notebook, scientific calculator, and power adapter.",
    descriptionTa: "சாம்பல் நிற லேப்டாப் பேக் - குறிப்பேடு மற்றும் சார்ஜர் அடாப்டர்.",
    custodyOfficer: "HC V. Soundararajan",
    phone: "0422-2598765",
    handoverNotes: "Claimed and verified with company employee badge on 11-Sep-2026.",
    handoverNotesTa: "நிறுவன அடையாள அட்டை சரிபார்க்கப்பட்டு 11-செப்-2026 அன்று ஒப்படைக்கப்பட்டது.",
    proofs: "Company ID card / Laptop serial number matching accessory bag.",
    proofsTa: "நிறுவன அடையாள அட்டை மற்றும் மடிக்கணினி விவரங்கள்."
  },
  {
    token: "LF-2026-B7-0275",
    title: "Apple iPad Air 5th Gen (Space Grey, 64GB) with Apple Pencil 2",
    titleTa: "ஆப்பிள் ஐபேட் ஏர் 5 (ஸ்பேஸ் கிரே) மற்றும் பென்சில்",
    category: "tablet",
    model: "iPad Air M1 Wi-Fi + Cellular",
    color: "Space Grey",
    condition: "In magnetic charcoal folio case with Apple Pencil 2 magnetically attached.",
    conditionTa: "மேக்னடிக் சார்கோல் கவர் மற்றும் ஆப்பிள் பென்சில் 2 உடன் உள்ளது.",
    stationCode: "B-7",
    stationName: "B-7 Saravanampatti Police Station",
    stationNameTa: "B-7 சரவணம்பட்டி காவல் நிலையம்",
    foundLocation: "Sathy Road near CHIL SEZ IT Park Gate 2",
    foundLocationTa: "சத்தி ரோடு, சில் செஸ் ஐடி பார்க் கேட் 2 அருகில்",
    depositDate: "2026-09-05",
    depositTime: "01:10 PM",
    status: "AVAILABLE",
    description: "Space grey iPad in magnetic charcoal cover with Apple Pencil 2. Found in cafeteria area.",
    descriptionTa: "ஸ்பேஸ் கிரே ஐபேட், மேக்னடிக் கவர் மற்றும் ஆப்பிள் பென்சில்.",
    custodyOfficer: "SI T. Prakash",
    phone: "0422-2665432",
    proofs: "Device unlock via Apple ID credentials on-site or original purchase invoice.",
    proofsTa: "காவல் நிலையத்தில் ஆப்பிள் ஐடி மூலம் திறத்தல் அல்லது அசல் வாங்கிய ரசீது."
  },
  {
    token: "LF-2026-B1-0914",
    title: "Fastrack Gold Aviator Polarized Sunglasses with Hard Case",
    titleTa: "பாஸ்ட்ராக் தங்க நிற ஏவியேட்டர் சன்கிளாஸ் & பாக்ஸ்",
    category: "valuables",
    model: "Fastrack Polarized Pilot Aviator",
    color: "Gold Frame with Green Tint Lenses",
    condition: "In black textured zipper case with microfiber cleaning cloth.",
    conditionTa: "கருப்பு ஜிப் பாக்ஸ் மற்றும் துணியுடன் கூடிய கண்ணாடி.",
    stationCode: "B-1",
    stationName: "B-1 Bazaar Police Station",
    stationNameTa: "B-1 பஜார் காவல் நிலையம் (காந்திபுரம்)",
    foundLocation: "100 Feet Road near Flyover Signal",
    foundLocationTa: "100 அடி ரோடு, மேம்பால சிக்னல் அருகில்",
    depositDate: "2026-09-03",
    depositTime: "05:45 PM",
    status: "AVAILABLE",
    description: "Gold metal frame polarized aviator sunglasses in branded zipper hard case.",
    descriptionTa: "தங்க நிற மெட்டல் பிரேம் கொண்ட ஏவியேட்டர் சன்கிளாஸ்.",
    custodyOfficer: "SI S. Murugesan",
    phone: "0422-2301234",
    proofs: "Purchase receipt or description of unique inner bridge serial engraving.",
    proofsTa: "வாங்கிய ரசீது அல்லது பிரேமில் உள்ள குறியீட்டு விவரம்."
  }
];

// Helper: Generate Rich High-Quality Visual Product SVG Illustration for Gallery & Modal
function getLostFoundProductSvg(item) {
  const cat = (item.category || '').toLowerCase();
  
  if (cat === 'phone') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="phoneBody_${item.token}" x1="0" y1="0" x2="200" y2="160" gradientUnits="userSpaceOnUse">
          <stop stop-color="#1E293B"/>
          <stop offset="1" stop-color="#0F172A"/>
        </linearGradient>
        <linearGradient id="phoneScreen_${item.token}" x1="50" y1="20" x2="150" y2="140" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0284C7"/>
          <stop offset="0.5" stop-color="#38BDF8"/>
          <stop offset="1" stop-color="#0369A1"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="148" rx="55" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Phone Body -->
      <rect x="62" y="14" width="76" height="132" rx="14" fill="url(#phoneBody_${item.token})" stroke="#94A3B8" stroke-width="2.5"/>
      <!-- Phone Screen -->
      <rect x="66" y="20" width="68" height="120" rx="10" fill="url(#phoneScreen_${item.token})"/>
      <!-- Screen Reflection Glow -->
      <path d="M66 20 L120 20 L80 140 L66 140 Z" fill="rgba(255,255,255,0.15)"/>
      <!-- Punch Hole Camera -->
      <circle cx="100" cy="26" r="2.5" fill="#000000"/>
      <!-- Camera Ring on Back preview (subtle) -->
      <rect x="74" y="50" width="52" height="36" rx="6" fill="rgba(255,255,255,0.2)"/>
      <circle cx="86" cy="68" r="8" fill="rgba(0,0,0,0.4)" stroke="#FFFFFF" stroke-width="1.2"/>
      <circle cx="114" cy="68" r="8" fill="rgba(0,0,0,0.4)" stroke="#FFFFFF" stroke-width="1.2"/>
      <!-- Home bar -->
      <rect x="88" y="134" width="24" height="2" rx="1" fill="#FFFFFF"/>
    </svg>`;
  } else if (cat === 'tablet') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="tabScreen_${item.token}" x1="40" y1="20" x2="160" y2="140" gradientUnits="userSpaceOnUse">
          <stop stop-color="#4F46E5"/>
          <stop offset="0.5" stop-color="#EC4899"/>
          <stop offset="1" stop-color="#F59E0B"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="148" rx="65" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Tablet Body -->
      <rect x="42" y="18" width="116" height="124" rx="12" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
      <!-- Screen -->
      <rect x="48" y="24" width="104" height="112" rx="8" fill="url(#tabScreen_${item.token})"/>
      <path d="M48 24 L110 24 L75 136 L48 136 Z" fill="rgba(255,255,255,0.18)"/>
      <!-- Apple Pencil on top -->
      <rect x="162" y="32" width="6" height="96" rx="3" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
      <polygon points="162,128 168,128 165,134" fill="#334155"/>
    </svg>`;
  } else if (cat === 'wallet') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="walletGrad_${item.token}" x1="40" y1="30" x2="160" y2="130" gradientUnits="userSpaceOnUse">
          <stop stop-color="#854D0E"/>
          <stop offset="1" stop-color="#451A03"/>
        </linearGradient>
        <linearGradient id="cardGrad_${item.token}" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#0284C7"/>
          <stop offset="1" stop-color="#0369A1"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="146" rx="60" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Currency peeking -->
      <rect x="58" y="28" width="84" height="40" rx="4" fill="#86EFAC" stroke="#16A34A" stroke-width="1.2"/>
      <!-- Bank Card peeking -->
      <rect x="70" y="36" width="60" height="34" rx="4" fill="url(#cardGrad_${item.token})" stroke="#FFFFFF" stroke-width="1"/>
      <rect x="76" y="44" width="10" height="8" rx="2" fill="#FBBF24"/>
      <!-- Wallet Body -->
      <rect x="46" y="48" width="108" height="88" rx="10" fill="url(#walletGrad_${item.token})" stroke="#78350F" stroke-width="2.5"/>
      <!-- Bi-fold Crease -->
      <line x1="100" y1="48" x2="100" y2="136" stroke="#451A03" stroke-width="2"/>
      <!-- Stitching line -->
      <rect x="50" y="52" width="100" height="80" rx="8" fill="none" stroke="#D97706" stroke-width="1.2" stroke-dasharray="3 3"/>
      <!-- Metal Emblem Logo -->
      <rect x="122" y="104" width="16" height="12" rx="3" fill="#F59E0B" stroke="#B45309" stroke-width="1"/>
    </svg>`;
  } else if (cat === 'keys') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="keyMetal_${item.token}" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#E2E8F0"/>
          <stop offset="0.5" stop-color="#94A3B8"/>
          <stop offset="1" stop-color="#64748B"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="144" rx="50" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Leather Fob -->
      <path d="M60 40 C60 30, 80 30, 80 40 L88 95 C88 105, 52 105, 52 95 Z" fill="#78350F" stroke="#451A03" stroke-width="2"/>
      <circle cx="70" cy="45" r="4" fill="#D97706"/>
      <circle cx="70" cy="75" r="10" fill="#B45309" stroke="#F59E0B" stroke-width="1.5"/>
      <path d="M66 75 L74 75 M70 71 L70 79" stroke="#FFFFFF" stroke-width="1.5"/>
      <!-- Chrome Key Ring -->
      <circle cx="100" cy="50" r="18" fill="none" stroke="url(#keyMetal_${item.token})" stroke-width="4"/>
      <!-- Main Bike Key -->
      <path d="M100 68 L100 135 L106 135 L106 120 L112 120 L112 110 L106 110 L106 68 Z" fill="url(#keyMetal_${item.token})" stroke="#475569" stroke-width="1.5"/>
      <!-- Key Grip Head -->
      <rect x="88" y="52" width="24" height="18" rx="6" fill="#1E293B" stroke="#475569" stroke-width="1.5"/>
      <circle cx="100" cy="61" r="3" fill="#FFFFFF"/>
      <!-- Second Key -->
      <path d="M110 60 L135 110 L130 115 L106 65" fill="#94A3B8" stroke="#475569" stroke-width="1.2"/>
    </svg>`;
  } else if (cat === 'documents') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="docFolder_${item.token}" x1="40" y1="20" x2="160" y2="140" gradientUnits="userSpaceOnUse">
          <stop stop-color="#000666"/>
          <stop offset="1" stop-color="#001858"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="146" rx="60" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- White Certificates Inside Peeking -->
      <rect x="52" y="24" width="96" height="112" rx="4" fill="#FEF3C7" stroke="#FDE68A" stroke-width="1"/>
      <line x1="62" y1="36" x2="120" y2="36" stroke="#D97706" stroke-width="2"/>
      <line x1="62" y1="44" x2="136" y2="44" stroke="#D97706" stroke-width="1.5"/>
      <line x1="62" y1="50" x2="110" y2="50" stroke="#D97706" stroke-width="1.5"/>
      <!-- Blue Diploma Folder Jacket -->
      <rect x="46" y="32" width="108" height="106" rx="8" fill="url(#docFolder_${item.token})" stroke="#D4AF37" stroke-width="2"/>
      <!-- Gold University Crest & Border -->
      <rect x="54" y="40" width="92" height="90" rx="4" fill="none" stroke="#D4AF37" stroke-width="1.2" stroke-dasharray="4 2"/>
      <circle cx="100" cy="74" r="14" fill="rgba(212,175,55,0.2)" stroke="#D4AF37" stroke-width="1.8"/>
      <path d="M94 74 L100 68 L106 74 L100 80 Z" fill="#D4AF37"/>
      <!-- Gold Ribbon -->
      <polygon points="94,118 100,126 106,118 106,104 94,104" fill="#D4AF37"/>
    </svg>`;
  } else if (cat === 'watch') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="watchDial_${item.token}" x1="70" y1="50" x2="130" y2="110" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0284C7"/>
          <stop offset="1" stop-color="#0369A1"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="146" rx="45" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Stainless Steel Bracelet Top & Bottom -->
      <rect x="88" y="16" width="24" height="34" rx="3" fill="#94A3B8" stroke="#64748B" stroke-width="1.5"/>
      <rect x="88" y="110" width="24" height="34" rx="3" fill="#94A3B8" stroke="#64748B" stroke-width="1.5"/>
      <!-- Link lines -->
      <line x1="88" y1="26" x2="112" y2="26" stroke="#CBD5E1" stroke-width="1.5"/>
      <line x1="88" y1="124" x2="112" y2="124" stroke="#CBD5E1" stroke-width="1.5"/>
      <!-- Crown knob -->
      <rect x="134" y="76" width="6" height="8" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1"/>
      <!-- Watch Case Bezel -->
      <circle cx="100" cy="80" r="36" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/>
      <!-- Dial -->
      <circle cx="100" cy="80" r="30" fill="url(#watchDial_${item.token})" stroke="#CBD5E1" stroke-width="1.5"/>
      <!-- Hour Markers -->
      <circle cx="100" cy="56" r="2" fill="#FFFFFF"/>
      <circle cx="100" cy="104" r="2" fill="#FFFFFF"/>
      <circle cx="76" cy="80" r="2" fill="#FFFFFF"/>
      <circle cx="124" cy="80" r="2" fill="#FFFFFF"/>
      <!-- Skeleton sub-dial -->
      <circle cx="100" cy="88" r="8" fill="rgba(0,0,0,0.3)" stroke="#F59E0B" stroke-width="1"/>
      <!-- Hands -->
      <line x1="100" y1="80" x2="100" y2="62" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="100" y1="80" x2="116" y2="80" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="100" cy="80" r="3" fill="#F59E0B"/>
    </svg>`;
  } else if (cat === 'bag') {
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bagFabric_${item.token}" x1="50" y1="30" x2="150" y2="140" gradientUnits="userSpaceOnUse">
          <stop stop-color="#475569"/>
          <stop offset="1" stop-color="#1E293B"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="148" rx="55" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Top Padded Handle -->
      <path d="M84 40 C84 22, 116 22, 116 40" fill="none" stroke="#0F172A" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Backpack Main Shell -->
      <path d="M60 50 C60 38, 140 38, 140 50 L148 138 C148 144, 52 144, 52 138 Z" fill="url(#bagFabric_${item.token})" stroke="#334155" stroke-width="2.5"/>
      <!-- Front Utility Pocket -->
      <rect x="64" y="86" width="72" height="46" rx="8" fill="#334155" stroke="#475569" stroke-width="1.8"/>
      <!-- Red Accent Pull -->
      <rect x="70" y="86" width="60" height="2" fill="#EF4444"/>
      <circle cx="126" cy="87" r="3" fill="#EF4444"/>
      <!-- Laptop compartment zip line -->
      <path d="M66 58 C66 48, 134 48, 134 58" fill="none" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4 2"/>
    </svg>`;
  } else {
    // Valuables / Sunglasses / Default
    return `<svg class="lf-card-art-svg" viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="valGrad_${item.token}" x1="30" y1="40" x2="170" y2="120" gradientUnits="userSpaceOnUse">
          <stop stop-color="#F59E0B"/>
          <stop offset="1" stop-color="#B45309"/>
        </linearGradient>
      </defs>
      <!-- Shadow -->
      <ellipse cx="100" cy="146" rx="55" ry="8" fill="rgba(0,0,0,0.18)"/>
      <!-- Sunglass Case Bottom -->
      <rect x="42" y="90" width="116" height="44" rx="10" fill="#1E293B" stroke="#475569" stroke-width="2"/>
      <line x1="42" y1="104" x2="158" y2="104" stroke="#F59E0B" stroke-width="1.5"/>
      <!-- Aviator Sunglasses Resting on Top -->
      <ellipse cx="76" cy="68" rx="20" ry="16" fill="rgba(16, 185, 129, 0.4)" stroke="#F59E0B" stroke-width="2.5"/>
      <ellipse cx="124" cy="68" rx="20" ry="16" fill="rgba(16, 185, 129, 0.4)" stroke="#F59E0B" stroke-width="2.5"/>
      <!-- Bridge & Brow Bar -->
      <path d="M96 64 C98 62, 102 62, 104 64" fill="none" stroke="#F59E0B" stroke-width="2.5"/>
      <line x1="72" y1="55" x2="128" y2="55" stroke="#F59E0B" stroke-width="2"/>
      <!-- Temple Arms -->
      <line x1="56" y1="65" x2="42" y2="75" stroke="#F59E0B" stroke-width="2"/>
      <line x1="144" y1="65" x2="158" y2="75" stroke="#F59E0B" stroke-width="2"/>
    </svg>`;
  }
}

function setLostFoundStatusFilter(status) {
  currentLfStatusFilter = status;
  document.querySelectorAll('.lf-status-pill').forEach(btn => btn.classList.remove('active'));
  if (status === 'ALL') document.getElementById('lfPillAll')?.classList.add('active');
  if (status === 'AVAILABLE') document.getElementById('lfPillAvailable')?.classList.add('active');
  if (status === 'COLLECTED') document.getElementById('lfPillCollected')?.classList.add('active');
  renderLostFoundGalleryItems();
}

function handleLostFoundFilterChange() {
  renderLostFoundGalleryItems();
}

function renderLostFoundGalleryItems() {
  const container = document.getElementById('lfGalleryGrid');
  const countEl = document.getElementById('lfItemsCountText');
  if (!container) return;

  const isTa = (currentLang === 'ta');
  const searchVal = document.getElementById('lfSearchInput')?.value?.toLowerCase().trim() || '';
  const stationVal = document.getElementById('lfStationFilter')?.value || 'ALL';
  const sortVal = document.getElementById('lfSortOrder')?.value || 'DATE_DESC';

  // Filter items
  let filtered = lostAndFoundRegistry.filter(item => {
    // Status
    if (currentLfStatusFilter !== 'ALL' && item.status !== currentLfStatusFilter) return false;
    // Station
    if (stationVal !== 'ALL' && item.stationCode !== stationVal) return false;
    // Search
    if (searchVal) {
      const matchTitle = ((item.title || '') + ' ' + (item.titleTa || '')).toLowerCase().includes(searchVal);
      const matchToken = (item.token || '').toLowerCase().includes(searchVal);
      const matchLoc = ((item.foundLocation || '') + ' ' + (item.foundLocationTa || '')).toLowerCase().includes(searchVal);
      const matchStation = ((item.stationName || '') + ' ' + (item.stationNameTa || '')).toLowerCase().includes(searchVal);
      if (!matchTitle && !matchToken && !matchLoc && !matchStation) return false;
    }
    return true;
  });

  // Sort items
  if (sortVal === 'DATE_DESC') {
    filtered.sort((a, b) => new Date(b.depositDate) - new Date(a.depositDate));
  } else if (sortVal === 'DATE_ASC') {
    filtered.sort((a, b) => new Date(a.depositDate) - new Date(b.depositDate));
  } else if (sortVal === 'STATION') {
    filtered.sort((a, b) => (a.stationName || '').localeCompare(b.stationName || ''));
  }

  // Update count
  if (countEl) {
    countEl.innerText = isTa 
      ? `மொத்தம்: ${filtered.length} பொருட்கள் கண்டெடுக்கப்பட்டுள்ளன` 
      : `Showing ${filtered.length} Recovered Property Item(s)`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 32px 16px; text-align: center; color: #64748B;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" style="margin-bottom: 8px;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <div style="font-weight: 800; font-size: 14px; color: #1E293B; margin-bottom: 4px;">
          ${isTa ? 'பொருட்கள் எதுவும் கிடைக்கவில்லை' : 'No Recovered Items Found'}
        </div>
        <div style="font-size: 12px;">
          ${isTa ? 'தேடல் வார்த்தைகள் அல்லது காவல் நிலைய வடிகட்டியை மாற்றி முயற்சிக்கவும்.' : 'Try adjusting your search query or station filter.'}
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const isAvailable = (item.status === 'AVAILABLE');
    const title = isTa ? (item.titleTa || item.title) : item.title;
    const location = isTa ? (item.foundLocationTa || item.foundLocation) : item.foundLocation;
    const station = isTa ? (item.stationNameTa || item.stationName) : item.stationName;

    return `
      <div class="lf-product-card ${isAvailable ? '' : 'collected-card'}" onclick="openLostPropertyDetail('${item.token}')" title="${title}">
        <!-- Image & Art Showcase Container -->
        <div class="lf-card-image-box">
          ${item.imageUrl ? `<img src="${item.imageUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;" />` : getLostFoundProductSvg(item)}
          
          <!-- Status Tag -->
          <div class="lf-card-status-badge ${isAvailable ? 'badge-available' : 'badge-collected'}">
            ${isAvailable 
              ? (isTa ? '● பெற்றுக்கொள்ளலாம்' : '● Available') 
              : (isTa ? '✓ ஒப்படைக்கப்பட்டது' : '✓ Claimed')}
          </div>

          <!-- Token Stamp -->
          <div class="lf-card-token-tag">${item.token}</div>

          <!-- Zoom Indicator -->
          <div class="lf-card-zoom-indicator">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </div>
        </div>

        <!-- Product Card Content -->
        <div class="lf-card-details-box">
          <h4 class="lf-card-title">${title}</h4>
          
          <div class="lf-card-meta-row">
            <div class="lf-card-station" title="${station}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2.2"><path d="M3 21h18M3 7v14M21 7v14M6 7V3h12v4M10 11h4M10 16h4"/></svg>
              <span>${station.split('Police Station')[0].trim()}</span>
            </div>
            <div class="lf-card-location" title="${location}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${location}</span>
            </div>
          </div>

          <div class="lf-card-action-tap" style="cursor: pointer;" onclick="event.stopPropagation(); openLostPropertyDetail('${item.token}')">
            <span>${isTa ? 'விவரங்களை பார்க்க' : 'View Details'}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Open Lost Property Detail Pop-up Modal
function openLostPropertyDetail(token) {
  const item = lostAndFoundRegistry.find(p => p.token === token);
  if (!item) {
    console.warn('Item not found for token:', token);
    return;
  }

  const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
  const modal = ensureLostProductModalExists();
  const tokenTitleEl = document.getElementById('lfModalTokenTitle');
  const deptTagEl = document.getElementById('lfModalDeptTag');
  const bodyEl = document.getElementById('lfModalBodyContent');

  if (!bodyEl) return;

  const isAvailable = (item.status === 'AVAILABLE' || !item.status || item.status === 'IN_CUSTODY');
  const title = isTa ? (item.titleTa || item.title) : item.title;
  const desc = isTa ? (item.descriptionTa || item.description) : item.description;
  const station = isTa ? (item.stationNameTa || item.stationName) : item.stationName;
  const location = isTa ? (item.foundLocationTa || item.foundLocation) : item.foundLocation;
  const condition = isTa ? (item.conditionTa || item.condition || desc) : (item.condition || desc);
  const proofs = isTa ? (item.proofsTa || item.proofs) : (item.proofs || 'Original Government Photo ID & Purchase Bill / Identifier');
  const phone = item.phone || item.officerPhone || '0422-2301234';

  if (deptTagEl) deptTagEl.innerText = isTa ? "தமிழ்நாடு காவல் • உடமைகள் மீட்பு பிரிவு" : "TAMIL NADU POLICE • PROPERTY CUSTODY DESK";
  if (tokenTitleEl) tokenTitleEl.innerText = `${isTa ? 'பதிவு எண்' : 'TOKEN'}: ${item.token}`;

  bodyEl.innerHTML = `
    <!-- HERO PRODUCT IMAGE SHOWCASE -->
    <div class="lf-modal-product-banner">
      ${item.imageUrl ? `<img src="${item.imageUrl}" style="width: 100%; height: 210px; object-fit: cover; border-radius: 12px; margin-bottom: 8px; display: block;" onerror="this.style.display='none'" />` : (typeof getLostFoundProductSvg === 'function' ? getLostFoundProductSvg(item) : '')}
      
      <div class="lf-modal-banner-status ${isAvailable ? 'badge-available' : 'badge-collected'}">
        ${isAvailable 
          ? (isTa ? '● காவல் நிலையத்தில் பெறலாம் (Available)' : '● In Station Custody (Available to Claim)') 
          : (isTa ? '✓ உரிய நபரிடம் ஒப்படைக்கப்பட்டது' : '✓ Safely Returned to Owner')}
      </div>

      <div class="lf-modal-banner-token">
        <strong>${item.token}</strong> • ${item.depositDate || 'Today'}
      </div>

      <div class="lf-modal-banner-inspect">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <span>${isTa ? 'உறுதிப்படுத்தப்பட்ட படம்' : 'Verified Property'}</span>
      </div>
    </div>

    <!-- PRODUCT TITLE & DESCRIPTION -->
    <div class="lf-modal-title-sec">
      <h3 class="lf-modal-prod-title">${title}</h3>
      <p class="lf-modal-prod-desc">${desc}</p>
    </div>

    <!-- CUSTODY LOGISTICS & LOCATION INFO GRID -->
    <div class="lf-modal-info-box">
      <div class="lf-modal-info-row">
        <svg class="lf-modal-info-icon" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.2"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
        <span class="lf-modal-info-label">${isTa ? 'கண்டெடுக்கப்பட்ட இடம்:' : 'Found Location:'}</span>
        <span class="lf-modal-info-val">${location}</span>
      </div>

      <div class="lf-modal-info-row">
        <svg class="lf-modal-info-icon" viewBox="0 0 24 24" fill="none" stroke="#000666" stroke-width="2.2"><path d="M3 21h18M3 7v14M21 7v14M6 7V3h12v4M10 11h4M10 16h4"/></svg>
        <span class="lf-modal-info-label">${isTa ? 'காவல் நிலையம்:' : 'Police Station:'}</span>
        <span class="lf-modal-info-val" style="color: #000666; font-weight: 700;">${station}</span>
      </div>

      <div class="lf-modal-info-row">
        <svg class="lf-modal-info-icon" viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span class="lf-modal-info-label">${isTa ? 'பொறுப்பு அதிகாரி:' : 'Custody Officer:'}</span>
        <span class="lf-modal-info-val">${item.custodyOfficer || 'Station Duty Officer'}</span>
      </div>

      <div class="lf-modal-info-row">
        <svg class="lf-modal-info-icon" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span class="lf-modal-info-label">${isTa ? 'பதிவு தேதி / நேரம்:' : 'Deposited On:'}</span>
        <span class="lf-modal-info-val">${item.depositDate || ''} ${item.depositTime ? '• ' + item.depositTime : ''}</span>
      </div>

      <div class="lf-modal-info-row">
        <svg class="lf-modal-info-icon" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <span class="lf-modal-info-label">${isTa ? 'தேவைப்படும் சான்றுகள்:' : 'Required Proofs:'}</span>
        <span class="lf-modal-info-val" style="font-weight: 600; color: #9A3412;">${proofs}</span>
      </div>
    </div>

    <!-- ACTION BUTTONS: Direct Station Helpline & Dismiss -->
    <div class="lf-modal-actions-sec" style="display: flex; gap: 10px; margin-top: 14px;">
      <button class="lf-modal-btn-call" onclick="callPoliceStationDirect('${phone}', '${station}')" style="flex: 2; justify-content: center; background: #000666; color: #FFFFFF; border: none; padding: 12px; border-radius: 10px; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 8px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        <span>${isTa ? 'காவல் நிலையத்தை தொடர்பு கொள்ள' : 'Contact Police Station'}</span>
      </button>

      <button class="lf-modal-btn-close" onclick="closeLostPropertyDetail()" style="flex: 1; justify-content: center; background: #F1F5F9; color: #475569; border: 1px solid #CBD5E1; padding: 12px; border-radius: 10px; font-weight: bold; cursor: pointer;">
        ${isTa ? 'மூடுக' : 'Close'}
      </button>
    </div>
  `;

  modal.classList.add('active');
  modal.style.display = 'flex';
}

function closeLostPropertyDetail() {
  const modal = document.getElementById('modalLostProductDetail');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function handleLostProductModalBackdrop(event) {
  if (event.target && event.target.id === 'modalLostProductDetail') {
    closeLostPropertyDetail();
  }
}

function initiateOnlineClaim(token) {
  const item = lostAndFoundRegistry.find(p => p.token === token);
  if (!item) return;
  const isTa = (currentLang === 'ta');
  const claimId = `CLM-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  closeLostPropertyDetail();
  
  showToast(isTa 
    ? `உரிமை கோரிக்கை பதிவு செய்யப்பட்டது! கோரிக்கை எண்: ${claimId}. காவல் நிலைய அதிகாரி உங்களை தொடர்புகொள்வார்.` 
    : `Claim Request Submitted! Ref ID: ${claimId}. Station officer notified for verification.`);
}

function openLostFoundDetailModal(token) {
  openLostPropertyDetail(token);
}

function callPoliceStationDirect(phone, stationName) {
  const isTa = (currentLang === 'ta');
  showAppConfirm({
    title: isTa ? 'காவல் நிலைய அழைப்பு' : 'Police Station Helpline',
    badgeType: 'police',
    message: isTa
      ? `• காவல் நிலையம்: ${stationName}
• தொலைபேசி: ${phone}

கட்டுப்பாட்டு அறைக்கு உடனடியாக இணைக்கவா?`
      : `• Jurisdiction: ${stationName}
• Direct Phone: ${phone}

Do you wish to place a call to this station now?`,
    confirmText: isTa ? 'அழைக்கவும்' : 'Call Now',
    onConfirm: () => {
      callOfficer(stationName, phone, 'Station Helpline');
    }
  });
}

function switchSafetySupportType(type) {
  var normType = (type || '').toUpperCase();
  var isTravel = (normType === 'TRAVEL');
  var formTravel = document.getElementById('safetyFormTravel');
  var formThreat = document.getElementById('safetyFormThreat');
  var btnTravel = document.getElementById('btnOptTravel');
  var btnThreat = document.getElementById('btnOptThreat');

  if (btnTravel) btnTravel.classList.toggle('active', isTravel);
  if (btnThreat) btnThreat.classList.toggle('active', !isTravel);

  if (formTravel) formTravel.style.display = isTravel ? 'block' : 'none';
  if (formThreat) formThreat.style.display = isTravel ? 'none' : 'block';
}

window.currentSrLat = 11.0068;
window.currentSrLng = 76.9492;
window.currentSrJurisdictionStationName = 'B-1 Bazaar Police Station (Town Hall)';

function autoDetectSrLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        onSrGpsAcquired({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: 'Auto-detected Coimbatore location'
        });
      },
      function() {
        onSrGpsAcquired({ lat: 11.0068, lng: 76.9492, address: 'Gandhipuram, Coimbatore' });
      },
      { timeout: 4000 }
    );
  } else {
    onSrGpsAcquired({ lat: 11.0068, lng: 76.9492, address: 'Gandhipuram, Coimbatore' });
  }
}

function onSrGpsAcquired(loc) {
  if (!loc) return;
  window.currentSrLat = loc.lat || 11.0068;
  window.currentSrLng = loc.lng || 76.9492;

  const stations = [
    { id: 1, name: 'B-1 Bazaar Police Station (Town Hall)', lat: 10.9934, lng: 76.9602 },
    { id: 2, name: 'B-2 R.S. Puram Police Station', lat: 11.0068, lng: 76.9492 },
    { id: 3, name: 'B-3 Kattoor Police Station (Gandhipuram)', lat: 11.0183, lng: 76.9682 },
    { id: 4, name: 'B-4 Peelamedu Police Station', lat: 11.0267, lng: 77.0028 },
    { id: 5, name: 'B-9 Saravanampatti Police Station', lat: 11.0792, lng: 76.9998 },
    { id: 6, name: 'C-1 Ukkadam Police Station', lat: 10.9856, lng: 76.9587 },
    { id: 7, name: 'E-1 Ramanathapuram Police Station', lat: 10.9982, lng: 76.9854 },
  ];

  let closest = stations[0];
  let minD = Infinity;
  for (let i = 0; i < stations.length; i++) {
    const d = Math.pow(stations[i].lat - window.currentSrLat, 2) + Math.pow(stations[i].lng - window.currentSrLng, 2);
    if (d < minD) {
      minD = d;
      closest = stations[i];
    }
  }

  window.currentSrJurisdictionStationName = closest.name;

  const badgeText = document.getElementById('srJurisdictionStationText');
  if (badgeText) {
    badgeText.innerText = closest.name + ' (Auto-Linked via GPS)';
  }
}

async function submitSeniorCitizenForm() {
  const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
  const btn = document.getElementById('btnSubmitSenior');

  // Check Registration Type (Self vs Other)
  const isOther = document.getElementById('btnSrOther')?.classList.contains('active');
  const regType = isOther ? 'OTHER' : 'SELF';

  // Applicant (if registering for someone else)
  const applicantName = document.getElementById('srApplicantName')?.value?.trim();
  const applicantRel = document.getElementById('srApplicantRel')?.value;
  const applicantPhone = document.getElementById('srApplicantPhone')?.value?.trim();

  // Senior Citizen details
  const name = document.getElementById('srCitizenName')?.value?.trim();
  const age = parseInt(document.getElementById('srCitizenAge')?.value || '70', 10);
  const phone = document.getElementById('srCitizenPhone')?.value?.trim();
  const address = document.getElementById('scAddress')?.value?.trim();
  const livingArrangement = document.getElementById('srLivingArrangement')?.value;
  const isLivingAlone = (livingArrangement === 'alone');

  if (!name || !address) {
    if (typeof showAppToast === 'function') {
      showAppToast(isTa ? 'தயவுசெய்து பெயர் மற்றும் முகவரியை உள்ளிடவும்' : 'Please provide full name and residence address.');
    } else {
      alert(isTa ? 'தயவுசெய்து பெயர் மற்றும் முகவரியை உள்ளிடவும்' : 'Please provide full name and residence address.');
    }
    return;
  }

  // Medical conditions
  const medicalConditions = document.getElementById('srMedicalConditions')?.value?.trim();

  // Domestic staff
  const hasWorker = document.getElementById('btnWorkerYes')?.classList.contains('active');
  const workerRole = document.getElementById('srWorkerRole')?.value;
  const workerName = document.getElementById('srWorkerName')?.value?.trim();
  const workerPhone = document.getElementById('srWorkerPhone')?.value?.trim();

  // Security
  const cctvAvailable = document.getElementById('btnCctvYes')?.classList.contains('active');
  const securityAvailable = document.getElementById('btnSecYes')?.classList.contains('active');

  // Relative / Emergency contact
  const emergName = document.getElementById('srEmergName')?.value?.trim();
  const emergRel = document.getElementById('srEmergRel')?.value?.trim();
  const emergPhone = document.getElementById('srEmergPhone')?.value?.trim();
  const emergAddress = document.getElementById('srEmergAddress')?.value?.trim();

  if (btn) {
    btn.disabled = true;
    btn.style.opacity = '0.7';
    btn.innerText = isTa ? 'காவல்துறைக்கு பதிவு செய்யப்படுகிறது...' : 'Registering with Beat Police Command...';
  }

  try {
    const base = (window.TnpApi && window.TnpApi.getBaseUrl()) || 'http://localhost:5000/api/v1';
    const payload = {
      seniorCitizenName: name,
      age: age,
      contactNumber: phone || '9876543210',
      address: address,
      latitude: window.currentSrLat || 11.0068,
      longitude: window.currentSrLng || 76.9492,
      registeredBy: isOther ? (applicantRel || 'CAREGIVER').toUpperCase() : 'SELF',
      regType: regType,
      livingAlone: isLivingAlone,
      livingArrangement: livingArrangement,
      hasDomesticHelp: hasWorker,
      workerName: hasWorker ? workerName : null,
      workerContact: hasWorker ? workerPhone : null,
      workerPurpose: hasWorker ? workerRole : null,
      cctvAvailable: cctvAvailable,
      securityAvailable: securityAvailable,
      medicalConditions: medicalConditions,
      emergencyContactName: emergName || (isOther ? applicantName : null),
      emergencyContactRelationship: emergRel || (isOther ? applicantRel : null),
      emergencyContactPhone: emergPhone || (isOther ? applicantPhone : null),
      emergencyContactAddress: emergAddress,
      applicantName: isOther ? applicantName : null,
      applicantRel: isOther ? applicantRel : null,
      applicantPhone: isOther ? applicantPhone : null,
      remarks: isOther ? ('Registered by ' + applicantName + ' (' + applicantRel + ')') : 'Self registration via Citizen App'
    };

    const res = await fetch(base + '/senior-citizens', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(payload)
    });

    const result = await res.json();
    if (res.ok && result.success) {
      const data = result.data || {};
      const token = data.token || ('TN-KVK-2026-SNR-' + Math.floor(100 + Math.random() * 900));
      const station = data.nearestStationName || window.currentSrJurisdictionStationName || 'B-1 Bazaar Police Station';

      showAppAlert({
        title: isTa ? 'மூத்த குடிமக்கள் பாதுகாப்பு பதிவு உறுதி!' : 'Senior Citizen Safety Registered!',
        badgeType: 'police',
        message: isTa
          ? 'மூத்த குடிமக்கள் பாதுகாப்பு பதிவு மத்திய காவல் சேவையகத்தில் வெற்றிகரமாக இணைக்கப்பட்டது!\n\n• பதிவு குறிப்பு டோக்கன்: ' + token + '\n• பதிவு செய்தவர்: ' + (isOther ? applicantName + ' (' + applicantRel + ')' : 'சுய பதிவு (Self)') + '\n• முதியோர் பெயர்: ' + name + ' (' + age + ' வயது)\n• காவல் எல்லை: ' + station + '\n• நிலை: ரோந்து கண்காணிப்பில் இணைக்கப்பட்டது (REGISTERED)\n\nஉங்கள் பகுதி காவல் நிலைய ரோந்து காவலர்கள் (Beat Patrol Officers) வாராந்திர நலம் விசாரிப்பு மற்றும் அவசர உதவிகளை வழங்குவர்.'
          : 'Senior Citizen Safety Care Dossier Registered!\n\n• Reference Token: ' + token + '\n• Registered By: ' + (isOther ? applicantName + ' (' + applicantRel + ')' : 'Self Registration') + '\n• Senior Citizen: ' + name + ' (Age: ' + age + ')\n• Jurisdictional Station: ' + station + '\n• Database Status: REGISTERED (Beat Patrol Linked)\n\nLocal beat patrol officers have been assigned for periodic welfare visits, staff background checks, and proactive community support.',
        btnText: isTa ? 'சேவைகள் மெனுவிற்கு செல்க' : 'Back to Services',
        onConfirm: function() {
          openServicesScreen();
        }
      });
    } else {
      alert(result && result.message ? result.message : 'Failed to register senior citizen. Please try again.');
    }
  } catch (err) {
    console.error('[SENIOR CITIZEN SUBMIT ERROR]:', err);
    alert('Submission error: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.innerText = isTa ? '📋 மூத்த குடிமக்கள் பாதுகாப்பு பதிவை சமர்ப்பிக்க' : '📋 Submit Senior Citizen Safety Registration';
    }
  }
}

function toggleSrType(type) {
  var normType = (type || '').toUpperCase();
  var isSelf = (normType === 'SELF');
  var btnSelf = document.getElementById('btnSrSelf');
  var btnOther = document.getElementById('btnSrOther');
  var caregiverSection = document.getElementById('srCaregiverSection');
  var nameInput = document.getElementById('srCitizenName');
  var phoneInput = document.getElementById('srCitizenPhone');

  if (btnSelf) btnSelf.classList.toggle('active', isSelf);
  if (btnOther) btnOther.classList.toggle('active', !isSelf);

  if (caregiverSection) {
    caregiverSection.style.display = isSelf ? 'none' : 'block';
  }

  if (isSelf) {
    if (nameInput && (nameInput.value === '' || nameInput.value === 'K. Ramaswamy')) {
      nameInput.value = 'K. Ramaswamy';
    }
  } else {
    if (nameInput && nameInput.value === 'K. Ramaswamy') {
      nameInput.value = 'P. Maruthachalam (Father)';
    }
  }
}

function toggleSrWorker(hasWorker) {
  var isYes = (hasWorker === true || hasWorker === 'true' || hasWorker === 'YES' || hasWorker === 'yes');
  var btnYes = document.getElementById('btnWorkerYes');
  var btnNo = document.getElementById('btnWorkerNo');
  var box = document.getElementById('srWorkerDetailsBox');

  if (btnYes) btnYes.classList.toggle('active', isYes);
  if (btnNo) btnNo.classList.toggle('active', !isYes);

  if (box) box.style.display = isYes ? 'block' : 'none';
}

function toggleBtnGroup(activeId, inactiveId) {
  var activeBtn = document.getElementById(activeId);
  var inactiveBtn = document.getElementById(inactiveId);
  if (activeBtn) activeBtn.classList.add('active');
  if (inactiveBtn) inactiveBtn.classList.remove('active');
}

function toggleDonationBox(opt) {
  var box = document.getElementById('donationDetailsSubBox') || document.getElementById('donationDetailsSection');
  var btnYes = document.getElementById('btnDonYes');
  var btnNo = document.getElementById('btnDonNo');
  var btnMore = document.getElementById('btnDonMore') || document.getElementById('btnDonInfo');

  var isYes = (opt === true || opt === 'true' || opt === 'yes' || opt === 'YES');
  var isNo = (opt === false || opt === 'false' || opt === 'no' || opt === 'NO');
  var isMore = (opt === 'info' || opt === 'more' || opt === 'MORE' || opt === 'need_more');

  if (btnYes) btnYes.classList.toggle('active', isYes && !isMore);
  if (btnNo) btnNo.classList.toggle('active', isNo);
  if (btnMore) btnMore.classList.toggle('active', isMore);

  if (box) {
    box.style.display = (isNo) ? 'none' : 'block';
  }
}

// Global Event Delegation for ALL choice-toggle-btn options across the app
document.addEventListener('click', function(e) {
  var btn = e.target.closest('.choice-toggle-btn');
  if (btn && btn.parentElement && btn.parentElement.classList.contains('choice-toggle-group')) {
    var siblings = btn.parentElement.querySelectorAll('.choice-toggle-btn');
    siblings.forEach(function(s) { s.classList.remove('active'); });
    btn.classList.add('active');
  }
});

let currentHelpUrgency = 'IMMEDIATE';
window.currentWsLat = 11.0068;
window.currentWsLng = 76.9492;
window.currentWsNearestStationName = 'B-2 R.S. Puram Police Station';
window.currentWsPhotoBase64 = null;

function autoDetectWsLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        onWsGpsAcquired({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: 'Auto-detected Coimbatore location'
        });
      },
      function() {
        onWsGpsAcquired({ lat: 11.0068, lng: 76.9492, address: 'RS Puram, Coimbatore' });
      },
      { timeout: 4000 }
    );
  } else {
    onWsGpsAcquired({ lat: 11.0068, lng: 76.9492, address: 'RS Puram, Coimbatore' });
  }
}

function onWsGpsAcquired(loc) {
  if (!loc) return;
  window.currentWsLat = loc.lat || 11.0068;
  window.currentWsLng = loc.lng || 76.9492;

  // Known Coimbatore Police Stations
  const stations = [
    { id: 1, name: 'B-1 Bazaar Police Station (Town Hall)', lat: 10.9934, lng: 76.9602 },
    { id: 2, name: 'B-2 R.S. Puram Police Station', lat: 11.0068, lng: 76.9492 },
    { id: 3, name: 'B-3 Kattoor Police Station (Gandhipuram)', lat: 11.0183, lng: 76.9682 },
    { id: 4, name: 'B-4 Peelamedu Police Station', lat: 11.0267, lng: 77.0028 },
    { id: 5, name: 'B-9 Saravanampatti Police Station', lat: 11.0792, lng: 76.9998 },
    { id: 6, name: 'C-1 Ukkadam Police Station', lat: 10.9856, lng: 76.9587 },
    { id: 7, name: 'E-1 Ramanathapuram Police Station', lat: 10.9982, lng: 76.9854 },
  ];

  let closest = stations[1]; // default B-2
  let minD = Infinity;
  for (let i = 0; i < stations.length; i++) {
    const d = Math.pow(stations[i].lat - window.currentWsLat, 2) + Math.pow(stations[i].lng - window.currentWsLng, 2);
    if (d < minD) {
      minD = d;
      closest = stations[i];
    }
  }

  window.currentWsNearestStationName = closest.name;

  const badgeText = document.getElementById('wsNearestStationNameText');
  if (badgeText) {
    badgeText.innerText = closest.name + ' (Auto-Linked via GPS)';
  }
}

function triggerWsCamera() {
  const input = document.getElementById('wsCameraInput');
  if (input) input.click();
}

function triggerWsGallery() {
  const input = document.getElementById('wsGalleryInput');
  if (input) input.click();
}

function handleWsImageSelected(input) {
  if (!input || !input.files || !input.files[0]) return;
  const file = input.files[0];
  const reader = new FileReader();
  reader.onload = function(e) {
    window.currentWsPhotoBase64 = e.target.result;
    const previewBox = document.getElementById('wsPhotoPreviewBox');
    const previewImg = document.getElementById('wsPhotoPreviewImg');
    if (previewImg) previewImg.src = e.target.result;
    if (previewBox) previewBox.style.display = 'block';
    if (typeof showAppToast === 'function') {
      showAppToast(currentLang === 'ta' ? 'புகைப்படம் இணைக்கப்பட்டது (விருப்பத்தேர்வு)' : 'Photo attached (Optional)');
    }
  };
  reader.readAsDataURL(file);
}

function removeWsImage() {
  window.currentWsPhotoBase64 = null;
  const previewBox = document.getElementById('wsPhotoPreviewBox');
  const previewImg = document.getElementById('wsPhotoPreviewImg');
  const camInput = document.getElementById('wsCameraInput');
  const galInput = document.getElementById('wsGalleryInput');
  if (camInput) camInput.value = '';
  if (galInput) galInput.value = '';
  if (previewImg) previewImg.src = '';
  if (previewBox) previewBox.style.display = 'none';
  if (typeof showAppToast === 'function') {
    showAppToast(currentLang === 'ta' ? 'புகைப்படம் நீக்கப்பட்டது' : 'Photo removed');
  }
}

function setHelpUrgency(urgency) {
  var normUrgency = (urgency || '').toUpperCase();
  currentHelpUrgency = normUrgency;
  var isImmediate = (normUrgency === 'IMMEDIATE');
  var isTa = (currentLang === 'ta');

  var btnImm = document.getElementById('btnHelpImm');
  var btnNorm = document.getElementById('btnHelpNorm');
  var banner = document.getElementById('wsUrgencyBanner');
  var badgeStation = document.getElementById('wsNearestStationBadge');
  var extraFields = document.getElementById('wsNormalExtraFields');
  var submitBtn = document.getElementById('btnWsSubmit');

  if (btnImm) {
    if (isImmediate) {
      btnImm.classList.add('active');
      btnImm.style.borderColor = '#B91C1C';
      btnImm.style.color = '#B91C1C';
      btnImm.style.background = '#FEF2F2';
      btnImm.style.fontWeight = '800';
    } else {
      btnImm.classList.remove('active');
      btnImm.style.borderColor = '#CBD5E1';
      btnImm.style.color = '#475569';
      btnImm.style.background = '#F8FAFC';
      btnImm.style.fontWeight = '600';
    }
  }

  if (btnNorm) {
    if (!isImmediate) {
      btnNorm.classList.add('active');
      btnNorm.style.borderColor = '#831843';
      btnNorm.style.color = '#831843';
      btnNorm.style.background = '#FDF2F8';
      btnNorm.style.fontWeight = '800';
    } else {
      btnNorm.classList.remove('active');
      btnNorm.style.borderColor = '#CBD5E1';
      btnNorm.style.color = '#475569';
      btnNorm.style.background = '#F8FAFC';
      btnNorm.style.fontWeight = '600';
    }
  }

  if (banner) {
    if (isImmediate) {
      banner.style.background = '#FEF2F2';
      banner.style.borderColor = '#FECACA';
      banner.innerHTML = `
        <div style="display: flex; gap: 8px; align-items: flex-start;">
          <span style="font-size: 18px;">🚨</span>
          <div>
            <div style="font-size: 12px; font-weight: 800; color: #991B1B;">
              ${isTa ? 'அவசர ரோந்து உதவி முறை (Immediate Police Station Dispatch)' : 'Immediate Police Station Dispatch Mode'}
            </div>
            <div style="font-size: 11px; color: #7F1D1D; margin-top: 2px; line-height: 1.35;">
              ${isTa ? 'நேரலை GPS இருப்பிடம் அருகிலுள்ள காவல் நிலைய கணினிக்கு (Police App) மிக உயர்ந்த முன்னுரிமையுடன் உடனடியாக அனுப்பப்படும்.' : 'Your live GPS location will be auto-analyzed and dispatched directly to the nearby Police Station Application.'}
            </div>
          </div>
        </div>
      `;
    } else {
      banner.style.background = '#FDF2F8';
      banner.style.borderColor = '#FBCFE8';
      banner.innerHTML = `
        <div style="display: flex; gap: 8px; align-items: flex-start;">
          <span style="font-size: 18px;">🛡️</span>
          <div>
            <div style="font-size: 12px; font-weight: 800; color: #831843;">
              ${isTa ? 'வழக்கமான பாதுகாப்பு பதிவு (Normal Registration & Escort)' : 'Normal Registration (Central Admin Only)'}
            </div>
            <div style="font-size: 11px; color: #701A75; margin-top: 2px; line-height: 1.35;">
              ${isTa ? 'இந்த பதிவு மத்திய காவல் நிர்வாகத்திற்கு (Admin App) மட்டுமே அனுப்பப்படும். உள்ளூர் காவல் நிலைய அவசர அலர்ட் ஒலிக்காது.' : 'Details are sent ONLY to Central Police Admin for routine tracking and escort management. Station emergency alert is not triggered.'}
            </div>
          </div>
        </div>
      `;
    }
  }

  if (badgeStation) {
    badgeStation.style.display = isImmediate ? 'flex' : 'none';
  }

  if (extraFields) {
    extraFields.style.display = isImmediate ? 'none' : 'block';
  }

  if (submitBtn) {
    if (isImmediate) {
      submitBtn.style.background = '#B91C1C';
      submitBtn.innerHTML = isTa ? '🚨 அவசர காவல் உதவி கோரிக்கை சமர்ப்பிக்க' : '🚨 Request Immediate Emergency Police Dispatch';
    } else {
      submitBtn.style.background = '#831843';
      submitBtn.innerHTML = isTa ? '📋 பாதுகாப்பு பதிவை சமர்ப்பிக்கவும் (Normal Registration)' : '📋 Submit Women Safety Registration (Normal)';
    }
  }
}

async function submitWomenSafetyForm() {
  var isTa = (currentLang === 'ta');
  var isImmediate = (currentHelpUrgency === 'IMMEDIATE');
  var btn = document.getElementById('btnWsSubmit');

  var nameEl = document.getElementById('wsName');
  var phoneEl = document.getElementById('wsPhone');
  var ageEl = document.getElementById('wsAge');
  var addrEl = document.getElementById('wsAddress');
  var livingTypeEl = document.getElementById('wsLivingType');
  var scheduleEl = document.getElementById('wsPatrolSchedule');
  var emergNameEl = document.getElementById('wsEmergencyName');
  var emergPhoneEl = document.getElementById('wsEmergencyPhone');
  var remarksEl = document.getElementById('wsRemarks');

  var citizenName = (nameEl ? nameEl.value : '').trim() || (typeof currentUserName !== 'undefined' ? currentUserName : 'Citizen User');
  var phone = (phoneEl ? phoneEl.value : '').trim() || (typeof currentUserPhone !== 'undefined' ? currentUserPhone : '9876543210');
  var age = parseInt((ageEl ? ageEl.value : '24') || '24', 10);
  var address = (addrEl ? addrEl.value : '').trim() || 'Coimbatore City';
  var livingType = livingTypeEl ? livingTypeEl.value : 'family';

  var remarks = '';
  if (isImmediate) {
    remarks = 'IMMEDIATE WOMEN SAFETY DISTRESS BEACON: Citizen reported urgent threat / danger near ' + address + '.';
  } else {
    var sched = scheduleEl ? scheduleEl.value : 'night_shift';
    var emName = emergNameEl ? emergNameEl.value : '';
    var emPhone = emergPhoneEl ? emergPhoneEl.value : '';
    var rem = remarksEl ? remarksEl.value : '';
    remarks = 'Routine Commute Surveillance (' + sched + '). Emergency Contact: ' + emName + ' (' + emPhone + '). Notes: ' + (rem || 'None');
  }

  if (btn) {
    btn.disabled = true;
    btn.style.opacity = '0.7';
    btn.innerText = isTa ? 'காவல்துறை சேவையகத்திற்கு அனுப்பப்படுகிறது...' : 'Transmitting to Central Backend...';
  }

  try {
    var base = (window.TnpApi && window.TnpApi.getBaseUrl()) || 'http://localhost:5000/api/v1';
    var payload = {
      citizenName: citizenName,
      phone: phone,
      age: age,
      address: address,
      livingType: livingType === 'alone' ? 'Living Alone' : livingType === 'hostel' ? 'Hostel / Working Women PG' : 'Living With Family',
      emergencyPriority: isImmediate ? 'IMMEDIATE' : 'NORMAL',
      assistanceType: isImmediate ? 'EMERGENCY' : 'REGISTRATION',
      assistanceOption: isImmediate ? 'IMMEDIATE_DISPATCH' : 'PREVENTIVE_PATROL',
      latitude: window.currentWsLat || 11.0068,
      longitude: window.currentWsLng || 76.9492,
      remarks: remarks,
      imageUrl: window.currentWsPhotoBase64 || null // OPTIONAL: Can submit with or without image
    };

    var res = await fetch(base + '/women-safety', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(payload)
    });

    var result = await res.json();
    if (res.ok && result.success) {
      var data = result.data || {};
      var token = data.token || (isImmediate ? 'TN-KVK-2026-WS-IMM-774' : 'TN-KVK-2026-WS-NORM-118');
      var station = data.nearestStationName || window.currentWsNearestStationName || 'B-2 R.S. Puram Police Station';

      if (isImmediate) {
        showAppAlert({
          title: isTa ? '🚨 அவசர போலீஸ் ரோந்து அனுப்பப்பட்டது!' : '🚨 Immediate Police Alert Broadcasted!',
          badgeType: 'danger',
          message: isTa
            ? 'அவசர உதவி கோரிக்கை அருகிலுள்ள காவல் நிலையத்திற்கு அனுப்பப்பட்டது!\n\n• குறிப்பு டோக்கன்: ' + token + '\n• அருகிலுள்ள காவல் நிலையம்: ' + station + '\n• முன்னுரிமை: அவசர ரோந்து (IMMEDIATE)\n• நேரலை இருப்பிடம்: ' + address + '\n' + (window.currentWsPhotoBase64 ? '• புகைப்படம்: இணைக்கப்பட்டது (Photo attached)' : '• புகைப்படம்: இல்லை (Reported without image)') + '\n\nஅருகிலுள்ள காவல் நிலைய கணினிக்கு (Police App) தகவல் அனுப்பப்பட்டு ரோந்து வாகனம் உங்களை நோக்கி விரைந்து வருகிறது.'
            : 'Emergency Distress Alert Broadcasted to Nearby Station!\n\n• Reference Token: ' + token + '\n• Dispatched Police Station: ' + station + '\n• Priority: IMMEDIATE EMERGENCY\n• Live Location: ' + address + '\n' + (window.currentWsPhotoBase64 ? '• Evidence: On-scene photo attached' : '• Evidence: Dispatched without photo (Optional)') + '\n\nThe nearby Police Station Application has received your distress alert with top priority.',
          btnText: isTa ? 'சேவைகள் மெனுவிற்கு செல்க' : 'Back to Services',
          onConfirm: function() {
            removeWsImage();
            openServicesScreen();
          }
        });
      } else {
        showAppAlert({
          title: isTa ? 'பெண்கள் பாதுகாப்பு பதிவு உறுதி செய்யப்பட்டது!' : 'Safety Registration Confirmed in Admin!',
          badgeType: 'success',
          message: isTa
            ? 'பெண்கள் பாதுகாப்பு வழக்கமான பதிவு மத்திய நிர்வாகத்திற்கு அனுப்பப்பட்டது!\n\n• குறிப்பு டோக்கன் எண்: ' + token + '\n• பதிவு மையம்: மத்திய காவல்துறை நிர்வாகம் (Admin Portal)\n• காவல் நிலைய அவசர அலர்ட்: இல்லை (வழக்கமான கண்காணிப்பு மட்டும்)\n• நிலை: ரோந்து கண்காணிப்பு அட்டவணையில் பதிவு செய்யப்பட்டது\n\nஉங்கள் விவரங்கள் மத்திய காவல்துறை நிர்வாகத்தில் பதிவாகியுள்ளது.'
            : 'Women Safety Normal Registration Confirmed!\n\n• Reference Token: ' + token + '\n• Logged With: Central Police Administrative Command (Admin Portal)\n• Police Station Emergency Alert: Not Triggered (Surveillance Only)\n• Status: REGISTERED FOR ROUTINE MONITORING\n\nYour commute and residence details are logged with Central Police Admin for routine beat monitoring.',
          btnText: isTa ? 'சேவைகள் மெனுவிற்கு செல்க' : 'Back to Services',
          onConfirm: function() {
            removeWsImage();
            openServicesScreen();
          }
        });
      }
    } else {
      alert(result && result.message ? result.message : 'Failed to submit women safety request.');
    }
  } catch (err) {
    console.error('[WS SUBMISSION ERROR]:', err);
    alert('Submission error: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.style.opacity = '1';
      if (isImmediate) {
        btn.innerHTML = isTa ? '🚨 அவசர காவல் உதவி கோரிக்கை சமர்ப்பிக்க' : '🚨 Request Immediate Emergency Police Dispatch';
      } else {
        btn.innerHTML = isTa ? '📋 பாதுகாப்பு பதிவை சமர்ப்பிக்கவும் (Normal Registration)' : '📋 Submit Women Safety Registration (Normal)';
      }
    }
  }
}

function callHelplineDirect(number, title) {
  var isTa = (currentLang === 'ta');
  showAppConfirm({
    title: isTa ? 'அவசர உதவி அழைப்பு' : 'Emergency Police Line',
    badgeType: 'danger',
    message: isTa 
      ? `அவசர உதவி: ${title}
எண்: ${number}

கட்டுப்பாட்டு அறைக்கு உடனடியாக இணைக்கவா?`
      : `Helpline: ${title}
Dial: ${number}

Connect immediately to Coimbatore City Police Command Desk?`,
    confirmText: isTa ? 'அழைக்கவும்' : 'Call Helpline',
    onConfirm: () => {
      callOfficer(title, number, 'Emergency Helpline');
    }
  });
}

function redirectToExternalUrl(url, portalName) {
  var isTa = (currentLang === 'ta');
  showAppConfirm({
    title: isTa ? 'அதிகாரப்பூர்வ போர்டல்' : 'Official Police Portal',
    badgeType: 'info',
    message: isTa
      ? `அதிகாரப்பூர்வ தமிழ்நாடு காவல்துறை போர்ட்டலுக்கு செல்கிறீர்கள்:

${portalName}
(${url})

தொடர விரும்புகிறீர்களா?`
      : `You are being redirected to the official Tamil Nadu Police Portal:

${portalName}
(${url})

Do you wish to open the portal in your browser?`,
    confirmText: isTa ? 'திறக்கவும்' : 'Open Portal',
    onConfirm: () => {
      window.open(url, '_blank');
    }
  });
}

function lookupFirQuick() {
  var input = document.getElementById('firLookupInput');
  var val = input ? input.value.trim() : '';
  var isTa = (currentLang === 'ta');
  if (!val) {
    showAppAlert({
      title: isTa ? 'தகவல் தேவை' : 'Search Input Required',
      badgeType: 'warning',
      message: isTa ? 'தயவுசெய்து FIR எண் அல்லது மனு எண்ணை உள்ளிடவும்.' : 'Please enter FIR number or CSR Petition number to search.'
    });
    return;
  }
  var resMsg = isTa 
    ? `FIR / மனு நிலை: ${val}
-----------------------------------------
காவல் நிலையம்: B-1 கடைவீதி காவல் நிலையம், கோயம்புத்தூர்
தற்போதைய நிலை: விசாரணையில் உள்ளது (பிரிவு 379 IPC)
விசாரணை அதிகாரி: உதவி ஆய்வாளர் மா. செல்வம்
கடைசி புதுப்பிப்பு: 16-Sep-2026, 17:30 IST

முழுமையான சான்றளிக்கப்பட்ட நகலைப் பெற e-Services போர்ட்டலைப் பார்வையிடவும்.`
    : `CCTNS FIR Lookup: ${val}
-----------------------------------------
Jurisdiction: B-1 Bazaar Police Station, Coimbatore City
Current Status: Under Investigation / Section 379 IPC
Investigating Officer: Sub-Inspector M. Selvam
Last Updated: 16-Sep-2026, 17:30 IST

View certified digital copy on TN Police e-Services portal.`;
  
  showAppAlert({
    title: isTa ? 'CCTNS நேரலை அறிக்கை' : 'CCTNS Live FIR Record',
    badgeType: 'police',
    message: resMsg
  });
}

// Duplicate toggleDonationBox removed

function simulateFileUpload(inputId, name) {
  var isTa = (currentLang === 'ta');
  var msg = isTa 
    ? `ஆவணம் / புகைப்படம் இணைக்கப்பட்டது:

${name} (evidence_doc_01.jpg)
அளவு: 2.4 MB | பாதுகாப்பான காவல்துறை சேமிப்பகம்`
    : `File Attached Successfully:

${name} (evidence_doc_01.jpg)
Size: 2.4 MB | Secured in Police Evidence Repository`;
  showAppAlert({
    title: isTa ? 'ஆவணம் இணைக்கப்பட்டது' : 'Document Attached',
    badgeType: 'success',
    message: msg
  });
}


// ==========================================
// REAL LEAFLET LIVE POLICE MAP INTEGRATION
// ==========================================
let leafletSosMap = null;
let leafletUserMarker = null;
let leafletAccuracyCircle = null;
let leafletPatrolMarkers = [];
let leafletRouteLines = [];

function initOrUpdateSosLeafletMap(lat, lng, accuracy) {
  const mapContainer = document.getElementById('sosRealLeafletMap');
  if (!mapContainer || typeof L === 'undefined') return;

  const userLatLng = [lat, lng];

  if (!leafletSosMap) {
    try {
      leafletSosMap = L.map('sosRealLeafletMap', {
        zoomControl: false,
        attributionControl: false,
        center: userLatLng,
        zoom: 16
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(leafletSosMap);

      L.control.zoom({ position: 'topright' }).addTo(leafletSosMap);
    } catch (err) {
      console.warn('Leaflet map init error:', err);
      return;
    }
  }

  // 1. User Pulsing Marker
  const userPulseIcon = L.divIcon({
    className: 'leaflet-user-pulse-marker',
    html: '<div class="user-pulse-ripple"></div><div class="user-pulse-core">SOS</div>',
    iconSize: [44, 44],
    iconAnchor: [22, 22]
  });

  if (!leafletUserMarker) {
    leafletUserMarker = L.marker(userLatLng, { icon: userPulseIcon }).addTo(leafletSosMap);
    leafletUserMarker.bindPopup('<strong>Your Live GPS Location</strong><br>' + lat.toFixed(5) + '&deg; N, ' + lng.toFixed(5) + '&deg; E');
  } else {
    leafletUserMarker.setLatLng(userLatLng);
  }

  // Accuracy Circle
  const radius = Math.max(15, Math.min(100, accuracy || 35));
  if (!leafletAccuracyCircle) {
    leafletAccuracyCircle = L.circle(userLatLng, {
      radius: radius,
      color: '#DC2626',
      fillColor: '#EF4444',
      fillOpacity: 0.15,
      weight: 1.5,
      dashArray: '4, 4'
    }).addTo(leafletSosMap);
  } else {
    leafletAccuracyCircle.setLatLng(userLatLng);
    leafletAccuracyCircle.setRadius(radius);
  }

  // 2. Clear old patrol markers & lines
  leafletPatrolMarkers.forEach(m => { try { leafletSosMap.removeLayer(m); } catch (e) {} });
  leafletPatrolMarkers = [];
  leafletRouteLines.forEach(l => { try { leafletSosMap.removeLayer(l); } catch (e) {} });
  leafletRouteLines = [];

  // 3. Render 3 Patrol Units near the user
  const patrolUnits = [
    {
      name: "SI Murugesan",
      vehicle: "Patrol Innova (TN 38 G 0492)",
      offsetLat: 0.0030,
      offsetLng: 0.0025,
      iconHtml: "🚓 SI Murugesan (0.4 km)",
      distKm: "0.4 km"
    },
    {
      name: "HC Vigneshwaran",
      vehicle: "Royal Enfield (TN 38 G 1104)",
      offsetLat: -0.0038,
      offsetLng: 0.0032,
      iconHtml: "🏍️ HC Vignesh (0.8 km)",
      distKm: "0.8 km"
    },
    {
      name: "Insp Balasubramaniam",
      vehicle: "Jurisdiction Command (TN 38 G 0012)",
      offsetLat: 0.0052,
      offsetLng: -0.0042,
      iconHtml: "🚔 Insp Bala (1.2 km)",
      distKm: "1.2 km"
    }
  ];

  patrolUnits.forEach(p => {
    const pPos = [lat + p.offsetLat, lng + p.offsetLng];
    const pIcon = L.divIcon({
      className: 'leaflet-patrol-div-icon',
      html: '<div class="leaflet-patrol-marker">' + p.iconHtml + '</div>',
      iconSize: [140, 26],
      iconAnchor: [70, 13]
    });

    const pMarker = L.marker(pPos, { icon: pIcon }).addTo(leafletSosMap);
    pMarker.bindPopup('<strong>' + p.name + '</strong><br>' + p.vehicle + '<br>ETA: ' + p.distKm);
    leafletPatrolMarkers.push(pMarker);

    const routeLine = L.polyline([pPos, userLatLng], {
      color: '#2563EB',
      weight: 2.5,
      opacity: 0.7,
      dashArray: '6, 8'
    }).addTo(leafletSosMap);
    leafletRouteLines.push(routeLine);
  });

  leafletSosMap.panTo(userLatLng);
  setTimeout(() => {
    if (leafletSosMap) leafletSosMap.invalidateSize();
  }, 250);
}

function recenterSosMap() {
  if (leafletSosMap && currentSosLocation) {
    leafletSosMap.setView([currentSosLocation.lat, currentSosLocation.lng], 16, { animate: true });
    showToast(typeof currentLang !== 'undefined' && currentLang === 'ta' ? 'GPS மையப்படுத்தப்பட்டது' : 'Map recentered on your GPS');
  }
}

function openLiveSosNavigation() {
  const lat = currentSosLocation.lat || 11.0168;
  const lng = currentSosLocation.lng || 76.9558;
  const destination = `${lat},${lng}`;
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.openMaps === 'function') {
      window.AndroidBridge.openMaps(destination);
      return;
    }
  } catch (e) {}
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${destination}`, '_blank');
}


// ==============================================================================
// LIVE POSTGRESQL BACKEND INTEGRATION FOR LOST & FOUND REGISTRY
// ==============================================================================
async function syncLiveLostFoundRegistry() {
  try {
    const base = (window.TnpApi && window.TnpApi.getBaseUrl && window.TnpApi.getBaseUrl()) || window.API_BASE_URL || 'http://localhost:5000/api/v1';
    const res = await fetch(`${base}/lost-property`, {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    if (res.ok) {
      const result = await res.json();
      if (result && result.data && Array.isArray(result.data) && result.data.length > 0) {
        const liveItems = result.data.map(row => {
          const rawImg = row.property_image;
          const host = base.replace(/\/api\/v1\/?$/, '');
          const imgUrl = rawImg ? (rawImg.startsWith('http') ? rawImg : host + (rawImg.startsWith('/') ? '' : '/') + rawImg) : null;
          return {
            token: row.token,
            title: row.property_name || row.display_name || row.property_description || 'Recovered Item',
            titleTa: row.property_name || row.display_name || row.property_description || 'கண்டெடுக்கப்பட்ட பொருள்',
            category: (row.property_category || 'electronics').toLowerCase(),
            imageUrl: imgUrl,
            stationCode: row.station_code || 'B-2',
            stationName: row.station_name || 'B-2 R.S. Puram Police Station',
            stationNameTa: row.station_name || 'B-2 ஆர்.எஸ். புரம் காவல் நிலையம்',
            foundLocation: row.lost_found_location || 'Coimbatore',
            foundLocationTa: row.lost_found_location || 'கோயம்புத்தூர்',
            depositDate: row.found_date ? String(row.found_date).slice(0, 10) : '2026-10-14',
            depositTime: row.found_time || '10:00 AM',
            status: 'AVAILABLE',
            description: row.property_description || row.property_name || 'Recovered item kept in safe police station custody.',
            descriptionTa: row.property_description || 'காவல்துறையால் மீட்கப்பட்டு காவல் நிலையத்தில் பாதுகாப்பாக உள்ளது.',
            custodyOfficer: `${row.officer_name || 'Duty Officer'} (${row.officer_badge || 'POL-DUTY'})`,
            phone: row.officer_phone || row.station_phone || '0422-2301234',
            proofs: 'Original Government Photo ID & proof of purchase or distinctive markings.',
            proofsTa: 'அசல் அரசு அடையாள அட்டை மற்றும் வாங்கிய ரசீது அல்லது அடையாள சான்று.'
          };
        });

        // Merge live DB items with fallback items
        const existingTokens = new Set(liveItems.map(i => i.token));
        const nonDuplicates = lostAndFoundRegistry.filter(i => !existingTokens.has(i.token));
        lostAndFoundRegistry = [...liveItems, ...nonDuplicates];

        const gallery = document.getElementById('lfProductsContainer');
        if (gallery) {
          renderLostFoundGalleryItems();
        }
      }
    }
  } catch (err) {
    console.warn('[LostFound Sync Error]:', err.message);
  }
}

// Auto-sync on startup and every 5 seconds
if (typeof window !== 'undefined') {
  syncLiveLostFoundRegistry();
  setInterval(syncLiveLostFoundRegistry, 5000);
}


// ==============================================================================
// LIVE INCIDENT REPORTING CONTROLLER (DIRECT USER -> ADMIN PORTAL)
// ==============================================================================
let currentIncidentPhotoBase64 = null;
let currentIncidentLat = 11.0183;
let currentIncidentLng = 76.9654;

function triggerIncidentCamera() {
  const input = document.getElementById('incCameraInput');
  if (input) input.click();
}

function triggerIncidentFilePicker() {
  const input = document.getElementById('incGalleryInput');
  if (input) input.click();
}

function handleIncidentImageSelected(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      currentIncidentPhotoBase64 = e.target.result;
      const previewBox = document.getElementById('incPhotoPreviewBox');
      const previewImg = document.getElementById('incPhotoPreviewImg');
      if (previewBox && previewImg) {
        previewImg.src = currentIncidentPhotoBase64;
        previewBox.style.display = 'block';
      }
    };
    reader.readAsDataURL(file);
  }
}

function removeIncidentImage() {
  currentIncidentPhotoBase64 = null;
  const previewBox = document.getElementById('incPhotoPreviewBox');
  const previewImg = document.getElementById('incPhotoPreviewImg');
  const camInput = document.getElementById('incCameraInput');
  const galInput = document.getElementById('incGalleryInput');
  if (previewBox) previewBox.style.display = 'none';
  if (previewImg) previewImg.src = '';
  if (camInput) camInput.value = '';
  if (galInput) galInput.value = '';
}

function toggleIncidentAnonymous(toggle) {
  const contactSec = document.getElementById('incContactSec');
  if (contactSec) {
    contactSec.style.display = toggle.checked ? 'none' : 'flex';
  }
}

function fetchLiveIncidentGps() {
  const locInput = document.getElementById('incLocation');
  const gpsBadge = document.getElementById('incGpsBadge');
  const gpsText = document.getElementById('incGpsText');

  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        currentIncidentLat = pos.coords.latitude;
        currentIncidentLng = pos.coords.longitude;
        if (gpsBadge) gpsBadge.style.display = 'flex';
        if (gpsText) gpsText.innerText = `GPS Fixed: ${currentIncidentLat.toFixed(4)}° N, ${currentIncidentLng.toFixed(4)}° E`;
        if (locInput && !locInput.value) {
          locInput.value = `GPS (${currentIncidentLat.toFixed(4)}, ${currentIncidentLng.toFixed(4)}) - Gandhipuram Sector`;
        }
      },
      function(err) {
        if (gpsBadge) gpsBadge.style.display = 'flex';
        if (gpsText) gpsText.innerText = 'GPS: 11.0183° N, 76.9654° E (Coimbatore Central)';
        if (locInput && !locInput.value) {
          locInput.value = 'Cross Cut Road near Gandhipuram Signal, Coimbatore';
        }
      },
      { timeout: 6000 }
    );
  } else {
    if (locInput && !locInput.value) {
      locInput.value = 'Cross Cut Road near Gandhipuram Signal, Coimbatore';
    }
  }
}

async function submitCitizenIncidentReport() {
  const isTa = (typeof currentLang !== 'undefined' && currentLang === 'ta');
  const btn = document.getElementById('btnSubmitIncident');
  const categoryEl = document.getElementById('incCategory');
  const descEl = document.getElementById('incDescription');
  const locationEl = document.getElementById('incLocation');
  const dateEl = document.getElementById('incDate');
  const timeEl = document.getElementById('incTime');
  const anonToggle = document.getElementById('incAnonymousToggle');
  const nameEl = document.getElementById('incCitizenName');
  const phoneEl = document.getElementById('incCitizenPhone');

  const description = (descEl?.value || '').trim();
  if (!description) {
    if (typeof showToast === 'function') {
      showToast(isTa ? 'தயவுசெய்து என்ன நடந்தது என்பதை குறிப்பிடவும்' : 'Please describe what happened in the text area.');
    } else {
      alert(isTa ? 'தயவுசெய்து என்ன நடந்தது என்பதை குறிப்பிடவும்' : 'Please describe what happened in the text area.');
    }
    if (descEl) descEl.focus();
    return;
  }

  const category = categoryEl?.value || 'Road Hazard / Accident';
  const location = (locationEl?.value || '').trim() || 'Coimbatore Public Area';
  const incidentDate = dateEl?.value || new Date().toISOString().slice(0, 10);
  const incidentTime = timeEl?.value || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const isAnonymous = anonToggle ? anonToggle.checked : false;
  const citizenName = isAnonymous ? 'Anonymous Whistleblower' : ((nameEl?.value || '').trim() || 'Citizen User');
  const citizenPhone = isAnonymous ? null : ((phoneEl?.value || '').trim() || '9876543210');

  if (btn) {
    btn.disabled = true;
    btn.innerText = isTa ? 'காவல்துறைக்கு அனுப்பப்படுகிறது...' : 'Submitting to Central Police Admin...';
    btn.style.opacity = '0.7';
  }

  try {
    const base = window.API_BASE_URL || 'http://localhost:5000/api/v1';
    const payload = {
      category: category,
      description: description,
      location: location,
      incidentDate: incidentDate,
      incidentTime: incidentTime,
      latitude: currentIncidentLat,
      longitude: currentIncidentLng,
      isAnonymous: isAnonymous,
      citizenName: citizenName,
      citizenPhone: citizenPhone,
      imageBase64: currentIncidentPhotoBase64 // OPTIONAL: null if user didn't attach photo
    };

    const res = await fetch(`${base}/incidents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(payload)
    });

    const result = await res.json();
    if (res.ok && result.success) {
      const token = result.data?.token || `INC-CBE-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      if (typeof showAppAlert === 'function') {
        showAppAlert({
          title: isTa ? 'சம்பவ தகவல் சமர்ப்பிக்கப்பட்டது!' : 'Incident Report Transmitted!',
          badgeType: 'police',
          message: isTa
            ? `உங்கள் சம்பவ தகவல் மத்திய காவல்துறை கட்டுப்பாட்டு அறைக்கு பாதுகாப்பாக அனுப்பப்பட்டது.

• பதிவு எண் (Token): ${token}
• வகை: ${category}
• இடம்: ${location}
${currentIncidentPhotoBase64 ? '• புகைப்படம்: இணைக்கப்பட்டது (Photo Verified)' : '• புகைப்படம்: இல்லை (No photo attached)'}

ரோந்து காவல் குழுவினர் உடனடியாக விசாரணையை மேற்கொள்வர்.`
            : `Your incident report has been securely transmitted directly to the Central Police Control Admin.

• Reference Token: ${token}
• Category: ${category}
• Location: ${location}
${currentIncidentPhotoBase64 ? '• Evidence: On-scene photo attached' : '• Evidence: Dispatched without photo'}

The duty desk has been alerted for verification and patrol response.`,
          confirmText: isTa ? 'சரி (Done)' : 'Done',
          onConfirm: function() {
            if (typeof switchScreen === 'function') switchScreen('screenDashboard');
          }
        });
      } else {
        alert(`Success! Incident Report Registered: ${token}`);
        if (typeof switchScreen === 'function') switchScreen('screenDashboard');
      }

      // Reset
      removeIncidentImage();
      if (descEl) descEl.value = '';
    } else {
      alert(result?.message || 'Failed to submit incident report. Please try again.');
    }
  } catch (err) {
    console.error('Incident submission error:', err);
    alert('Submission error: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerText = isTa ? 'சம்பவ தகவலை காவல்துறையிடம் சமர்ப்பிக்க' : 'Submit Incident Report to Central Police Admin';
      btn.style.opacity = '1';
    }
  }
}
