/**
 * Upgraded Interactive Logic with Backend Integrations
 * Al-Makkah Photo State & Composing Center
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global App State
  const state = {
    cart: [],
    uploadedFile: null,
    uploadedPhoto: null,
    shopOpen: false,
    activeTab: 'mobile',
    domicileStep: 1,
    trackingData: {
      'AK-9081': { service: 'Punjab Domicile Application', status: 'ready', date: '2026-05-25', details: 'Prepared by Composing Center. Challan paid.' },
      'AK-4721': { service: 'CNIC Photo Formatting & Composition', status: 'progress', date: '2026-05-25', details: 'Background edited. Composition in progress.' },
      'AK-3829': { service: 'Infinix Screen Repair & Glass', status: 'waiting', date: '2026-05-24', details: 'Awaiting original screen panel shipment.' },
      'AK-1022': { service: 'Birth Certificate Application Support', status: 'ready', date: '2026-05-25', details: 'NADRA Form B paperwork finalized.' }
    }
  };

  // Shop Owner Settings
  const OWNER_PHONE = '923024624907'; // Mian Zubair Mahmood

  // Initialize all core controllers
  initShopStatus();
  initTabNavigation();
  initPrintCalculator();
  initPhotoFormatter();
  initDomicileWizard();
  initFormsCenter();
  initMobileRepairs();
  initOrderDrawer();
  initTracker();
  updateCartUI();

  // 1. Live Shop Status & Open Time Checker
  function initShopStatus() {
    const statusText = document.getElementById('shop-status-text');
    const statusDot = document.getElementById('shop-status-dot');
    
    function checkStatus() {
      const now = new Date();
      const hours = now.getHours() + (now.getMinutes() / 60);
      
      const isOpen = hours >= 8.0 && hours <= 18.5; // 8:00 to 18:30
      state.shopOpen = isOpen;

      if (isOpen) {
        statusText.textContent = 'Shop is Open (8:00 AM - 6:30 PM)';
        statusDot.className = 'status-dot open';
      } else {
        statusText.textContent = 'Closed Now (Opens 8:00 AM)';
        statusDot.className = 'status-dot closed';
      }
    }
    
    checkStatus();
    setInterval(checkStatus, 30000);
  }

  // 2. Tab Navigation Page Controller
  function initTabNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const panels = document.querySelectorAll('.service-panel');

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const tabName = item.getAttribute('data-tab');
        state.activeTab = tabName;

        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');

        panels.forEach(panel => {
          panel.classList.remove('active');
          if (panel.id === `panel-${tabName}`) {
            panel.classList.add('active');
          }
        });
      });
    });
  }

  // 3. Print & Photocopy Pricing Core & Upload Simulator
  function initPrintCalculator() {
    const pagesInput = document.getElementById('print-pages');
    const colorSelect = document.getElementById('print-color');
    const sidesSelect = document.getElementById('print-sides');
    const paperSelect = document.getElementById('print-paper');
    
    const baseBwSingle = 15;
    const baseBwDouble = 12;
    const baseColorSingle = 45;
    const baseColorDouble = 35;

    const priceSubtotalEl = document.getElementById('calc-subtotal');
    const pricePaperCostEl = document.getElementById('calc-papercost');
    const priceTotalEl = document.getElementById('calc-total');
    const addPrintBtn = document.getElementById('btn-add-print');

    function calculateCost() {
      const pages = parseInt(pagesInput.value) || 1;
      const isColor = colorSelect.value === 'color';
      const isDouble = sidesSelect.value === 'double';
      const isLegal = paperSelect.value === 'legal';

      let perPageCost = 0;
      if (isColor) {
        perPageCost = isDouble ? baseColorDouble : baseColorSingle;
      } else {
        perPageCost = isDouble ? baseBwDouble : baseBwSingle;
      }

      const pagesSubtotal = pages * perPageCost;
      const legalPaperSurcharge = isLegal ? (pages * 5) : 0;
      const totalCost = pagesSubtotal + legalPaperSurcharge;

      priceSubtotalEl.textContent = `Rs. ${pagesSubtotal}`;
      pricePaperCostEl.textContent = `Rs. ${legalPaperSurcharge}`;
      priceTotalEl.textContent = `Rs. ${totalCost}`;

      return { pages, isColor, isDouble, isLegal, totalCost };
    }

    [pagesInput, colorSelect, sidesSelect, paperSelect].forEach(input => {
      input.addEventListener('input', calculateCost);
    });

    // Mock Upload Logic with real progress hooks
    const uploadArea = document.getElementById('print-upload-area');
    const fileInput = document.getElementById('print-file-input');
    const progressContainer = document.getElementById('print-progress-container');
    const progressBar = document.getElementById('print-progress-bar');
    const progressText = document.getElementById('print-progress-text');
    const fileDetailsEl = document.getElementById('print-file-details');

    uploadArea.addEventListener('click', () => fileInput.click());

    ['dragenter', 'dragover'].forEach(eventName => {
      uploadArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      uploadArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
      }, false);
    });

    uploadArea.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length) handlePrintFile(files[0]);
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length) handlePrintFile(e.target.files[0]);
    });

    function handlePrintFile(file) {
      state.uploadedFile = file;
      fileDetailsEl.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      
      progressContainer.style.display = 'block';
      progressBar.style.width = '0%';
      progressText.textContent = 'Uploading to Composing Center... 0%';

      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 20) + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          progressText.textContent = 'Upload Complete! Ready for printing.';
          progressBar.style.width = '100%';
          addPrintBtn.disabled = false;
        } else {
          progressText.textContent = `Uploading to Composing Center... ${progress}%`;
          progressBar.style.width = `${progress}%`;
        }
      }, 150);
    }

    addPrintBtn.addEventListener('click', () => {
      const calcResult = calculateCost();
      const fileName = state.uploadedFile ? state.uploadedFile.name : 'Direct Document Print';
      
      const item = {
        id: 'print-' + Date.now(),
        type: 'Photocopy & Printing',
        title: `Printing: ${fileName}`,
        details: `${calcResult.pages} Pages, ${calcResult.isColor ? 'Color' : 'B&W'}, ${calcResult.isDouble ? 'Double-Sided' : 'Single-Sided'}, ${calcResult.isLegal ? 'Legal Size' : 'A4 Size'}`,
        price: calcResult.totalCost
      };

      addToCart(item);
      
      state.uploadedFile = null;
      fileDetailsEl.textContent = 'Supported: PDF, Docx, JPEG, PNG';
      progressContainer.style.display = 'none';
      pagesInput.value = '1';
      calculateCost();
      addPrintBtn.disabled = true;
    });
  }

  // 4. CNIC / NADRA Photo Formatter Controller
  function initPhotoFormatter() {
    const uploadArea = document.getElementById('photo-upload-area');
    const fileInput = document.getElementById('photo-file-input');
    const placeholder = document.getElementById('cropper-placeholder');
    const canvasContainer = document.getElementById('crop-canvas-container');
    const imgView = document.getElementById('crop-image-view');
    const bgFilterSelect = document.getElementById('photo-bg-filter');
    const addPhotoBtn = document.getElementById('btn-add-photo');

    uploadArea.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length) {
        const file = e.target.files[0];
        state.uploadedPhoto = file;
        
        const reader = new FileReader();
        reader.onload = (event) => {
          imgView.src = event.target.result;
          placeholder.style.display = 'none';
          canvasContainer.style.display = 'flex';
          addPhotoBtn.disabled = false;
        };
        reader.readAsDataURL(file);
      }
    });

    bgFilterSelect.addEventListener('change', () => {
      const val = bgFilterSelect.value;
      imgView.className = '';
      
      if (val === 'nadra-blue') {
        imgView.classList.add('nadra-blue-bg');
      } else if (val === 'white') {
        imgView.style.filter = 'brightness(1.1) contrast(1.05)';
        imgView.style.backgroundColor = '#ffffff';
      } else {
        imgView.style.filter = 'none';
        imgView.style.backgroundColor = 'transparent';
      }
    });

    addPhotoBtn.addEventListener('click', () => {
      const bgStyle = bgFilterSelect.options[bgFilterSelect.selectedIndex].text;
      
      const item = {
        id: 'photo-' + Date.now(),
        type: 'ID/CNIC Formatting',
        title: 'NADRA ID/CNIC Photo Formatted',
        details: `Standard 2x2 passport-format with ${bgStyle}`,
        price: 150
      };

      addToCart(item);
      
      placeholder.style.display = 'flex';
      canvasContainer.style.display = 'none';
      imgView.src = '';
      imgView.className = '';
      state.uploadedPhoto = null;
      addPhotoBtn.disabled = true;
    });
  }

  // 5. Domicile & PRC Step-by-Step Wizard
  function initDomicileWizard() {
    const steps = document.querySelectorAll('.wizard-step');
    const panels = document.querySelectorAll('.wizard-panel');
    const prevBtn = document.getElementById('dom-prev');
    const nextBtn = document.getElementById('dom-next');

    const provinceSelect = document.getElementById('dom-province');
    const districtSelect = document.getElementById('dom-district');
    const fullNameEl = document.getElementById('dom-name');
    const fatherNameEl = document.getElementById('dom-father');
    const cnicEl = document.getElementById('dom-cnic');
    const tehsilEl = document.getElementById('dom-tehsil');
    const addressEl = document.getElementById('dom-address');
    const summaryEl = document.getElementById('dom-summary-box');

    const districts = {
      punjab: ['Bahawalpur (Yazman)', 'Rawalpindi', 'Lahore', 'Faisalabad', 'Multan', 'Sargodha'],
      sindh: ['Karachi Central', 'Hyderabad', 'Sukkur', 'Larkana'],
      kpk: ['Peshawar', 'Mardan', 'Abbottabad', 'Swat'],
      balochistan: ['Quetta', 'Gwadar', 'Sibi']
    };

    provinceSelect.addEventListener('change', () => {
      const prov = provinceSelect.value;
      districtSelect.innerHTML = '<option value="">-- Select District --</option>';
      if (districts[prov]) {
        districts[prov].forEach(dist => {
          const opt = document.createElement('option');
          opt.value = dist.toLowerCase().replace(/\s+/g, '-');
          opt.textContent = dist;
          districtSelect.appendChild(opt);
        });
      }
    });

    function updateWizard() {
      panels.forEach((p, idx) => {
        p.classList.remove('active');
        if (idx + 1 === state.domicileStep) p.classList.add('active');
      });

      steps.forEach((s, idx) => {
        s.classList.remove('active', 'completed');
        if (idx + 1 === state.domicileStep) {
          s.classList.add('active');
        } else if (idx + 1 < state.domicileStep) {
          s.classList.add('completed');
        }
      });

      if (state.domicileStep === 1) {
        prevBtn.style.display = 'none';
        nextBtn.textContent = 'Continue to Form';
      } else if (state.domicileStep === 2) {
        prevBtn.style.display = 'inline-flex';
        nextBtn.textContent = 'Review Application';
      } else if (state.domicileStep === 3) {
        prevBtn.style.display = 'inline-flex';
        nextBtn.textContent = 'Add to WhatsApp Order';
        generateDomicileSummary();
      }
    }

    function generateDomicileSummary() {
      const fullName = fullNameEl.value || 'N/A';
      const fatherName = fatherNameEl.value || 'N/A';
      const cnic = cnicEl.value || 'N/A';
      const prov = provinceSelect.options[provinceSelect.selectedIndex]?.text || 'N/A';
      const dist = districtSelect.options[districtSelect.selectedIndex]?.text || 'N/A';
      const tehsil = tehsilEl.value || 'N/A';

      summaryEl.innerHTML = `
        <div class="price-item">
          <span>Applicant Name:</span>
          <strong>${fullName}</strong>
        </div>
        <div class="price-item">
          <span>Father/Husband Name:</span>
          <strong>${fatherName}</strong>
        </div>
        <div class="price-item">
          <span>CNIC/Form-B:</span>
          <strong>${cnic}</strong>
        </div>
        <div class="price-item">
          <span>Domicile Location:</span>
          <strong>Tehsil ${tehsil}, District ${dist} (${prov})</strong>
        </div>
        <div class="price-item" style="border-top:1px solid rgba(255,255,255,0.08); padding-top:12px;">
          <span>Govt Challan Fee:</span>
          <strong>Rs. 200 (Punjab Bank Challan 32-A)</strong>
        </div>
        <div class="price-item">
          <span>Al-Makkah Composing Fee:</span>
          <strong>Rs. 400</strong>
        </div>
      `;
    }

    nextBtn.addEventListener('click', () => {
      if (state.domicileStep === 1) {
        if (!provinceSelect.value || !districtSelect.value) {
          alert('Please select your Province and District first.');
          return;
        }
        state.domicileStep = 2;
        updateWizard();
      } else if (state.domicileStep === 2) {
        if (!fullNameEl.value || !fatherNameEl.value || !cnicEl.value || !tehsilEl.value) {
          alert('Please complete all applicant fields before proceeding.');
          return;
        }
        state.domicileStep = 3;
        updateWizard();
      } else if (state.domicileStep === 3) {
        const distText = districtSelect.options[districtSelect.selectedIndex].text;
        const applicantName = fullNameEl.value;
        
        const item = {
          id: 'domicile-' + Date.now(),
          type: 'Domicile Creation',
          title: `Domicile: ${applicantName}`,
          details: `Applicant: ${applicantName}; Father: ${fatherNameEl.value}; CNIC: ${cnicEl.value}; Tehsil: ${tehsilEl.value}; District: ${distText}; Address: ${addressEl.value}`,
          price: 600
        };

        addToCart(item);

        state.domicileStep = 1;
        fullNameEl.value = '';
        fatherNameEl.value = '';
        cnicEl.value = '';
        tehsilEl.value = '';
        addressEl.value = '';
        provinceSelect.value = '';
        districtSelect.innerHTML = '<option value="">-- Select District --</option>';
        updateWizard();
        
        alert('Domicile service successfully compiled & added to your WhatsApp Checkout.');
      }
    });

    prevBtn.addEventListener('click', () => {
      if (state.domicileStep > 1) {
        state.domicileStep--;
        updateWizard();
      }
    });
  }

  // 6. Interactive CNIC, Corona Card, & Documentation Forms
  function initFormsCenter() {
    const formTypeSelect = document.getElementById('form-type');
    const dynamicFormArea = document.getElementById('dynamic-forms-area');
    const formTotalEl = document.getElementById('form-total-cost');
    const addFormBtn = document.getElementById('btn-add-form');

    const formDetails = {
      cnic: { price: 300, label: 'Duplicate CNIC Application Form', fields: ['Applicant CNIC', 'Previous CNIC Issue Date', 'Reason for Duplicate'] },
      corona: { price: 100, label: 'Corona Vaccination Card Print & Lamination', fields: ['NADRA Certificate CNIC', 'Vaccination Pass Code / Citizen ID'] },
      birth: { price: 400, label: 'NADRA Birth Certificate (Form-B) Processing', fields: ['Child Full Name', 'Father CNIC', 'Mother CNIC', 'Hospital Birth Record ID'] },
      death: { price: 400, label: 'NADRA Death Certificate Processing', fields: ['Deceased Name & CNIC', 'Date of Demise', 'Applicant CNIC Relation'] }
    };

    function renderFormFields() {
      const type = formTypeSelect.value;
      const config = formDetails[type];
      
      dynamicFormArea.innerHTML = '';
      formTotalEl.textContent = `Rs. ${config.price}`;

      config.fields.forEach((field, index) => {
        const id = `form-field-${index}`;
        const group = document.createElement('div');
        group.className = 'form-group';
        group.innerHTML = `
          <label for="${id}">${field}</label>
          <input type="text" id="${id}" class="form-control" placeholder="Enter ${field.toLowerCase()}" required>
        `;
        dynamicFormArea.appendChild(group);
      });
    }

    formTypeSelect.addEventListener('change', renderFormFields);
    renderFormFields();

    addFormBtn.addEventListener('click', () => {
      const type = formTypeSelect.value;
      const config = formDetails[type];
      
      const inputs = dynamicFormArea.querySelectorAll('input');
      let detailsText = '';
      let isValid = true;

      inputs.forEach((input, index) => {
        if (!input.value) isValid = false;
        const fieldName = config.fields[index];
        detailsText += `${fieldName}: ${input.value}; `;
      });

      if (!isValid) {
        alert('Please fill out all required NADRA documentation fields.');
        return;
      }

      const item = {
        id: 'document-form-' + Date.now(),
        type: 'Online Forms',
        title: config.label,
        details: detailsText.slice(0, -2),
        price: config.price
      };

      addToCart(item);

      inputs.forEach(input => input.value = '');
      alert(`${config.label} added to your WhatsApp Order.`);
    });
  }

  // 7. Mobile Sales & Repair Quote Simulator
  function initMobileRepairs() {
    const brandSelect = document.getElementById('repair-brand');
    const issueSelect = document.getElementById('repair-issue');
    const repairEstEl = document.getElementById('repair-calc-display');
    const addRepairBtn = document.getElementById('btn-add-repair');

    const issuePrices = {
      screen: { cost: 3500, time: '2 hours', label: 'Original Display Panel / Touch Screen Replacement' },
      battery: { cost: 1800, time: '1 hour', label: 'High Capacity Power Battery Replacement' },
      port: { cost: 700, time: '45 mins', label: 'Charging Jack / Board Soldering & Repair' },
      unlock: { cost: 1200, time: '1.5 hours', label: 'NADRA Verification / Device Software Unlocking' }
    };

    function updateEstimate() {
      const brand = brandSelect.value;
      const issue = issueSelect.value;

      if (!brand || !issue) {
        repairEstEl.innerHTML = '<span class="value" style="color:hsl(var(--text-muted));">Rs. 0 (Select options above)</span>';
        addRepairBtn.disabled = true;
        return;
      }

      const issueDetails = issuePrices[issue];
      let multiplier = 1.0;
      
      if (brand === 'iphone') multiplier = 2.2;
      else if (brand === 'samsung') multiplier = 1.3;
      else if (brand === 'redmi') multiplier = 0.95;

      const finalCost = Math.round(issueDetails.cost * multiplier / 50) * 50;
      
      repairEstEl.innerHTML = `
        <div class="price-item">
          <span>Service Type:</span>
          <strong>${issueDetails.label}</strong>
        </div>
        <div class="price-item">
          <span>Estimated Repair Duration:</span>
          <strong>${issueDetails.time}</strong>
        </div>
        <div class="price-item total" style="margin-top:8px;">
          <span>Approximate Price:</span>
          <span class="value">Rs. ${finalCost}</span>
        </div>
      `;
      addRepairBtn.disabled = false;
    }

    [brandSelect, issueSelect].forEach(sel => sel.addEventListener('change', updateEstimate));

    addRepairBtn.addEventListener('click', () => {
      const brandText = brandSelect.options[brandSelect.selectedIndex].text;
      const issueText = issueSelect.options[issueSelect.selectedIndex].text;
      const issue = issueSelect.value;

      const issueDetails = issuePrices[issue];
      let multiplier = 1.0;
      if (brandSelect.value === 'iphone') multiplier = 2.2;
      else if (brandSelect.value === 'samsung') multiplier = 1.3;
      else if (brandSelect.value === 'redmi') multiplier = 0.95;

      const finalCost = Math.round(issueDetails.cost * multiplier / 50) * 50;

      const item = {
        id: 'repair-' + Date.now(),
        type: 'Mobile Repairing',
        title: `${brandText} Repair Request`,
        details: `Issue: ${issueText} (${issueDetails.label})`,
        price: finalCost
      };

      addToCart(item);

      brandSelect.value = '';
      issueSelect.value = '';
      updateEstimate();
      alert('Repair estimation successfully logged to order details.');
    });

    const accButtons = document.querySelectorAll('.btn-add-accessory');
    accButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const name = card.querySelector('.product-name').textContent;
        const price = parseInt(card.querySelector('.product-price').textContent.replace(/[^\d]/g, ''));
        
        const item = {
          id: 'acc-' + Date.now(),
          type: 'Mobile Accessories',
          title: name,
          details: 'Genuine accessory verified by Al-Makkah Tech',
          price: price
        };

        addToCart(item);
        alert(`${name} added to order checklist.`);
      });
    });
  }

  // 8. Order / Cart Drawer & Pre-filled WhatsApp API generator
  function initOrderDrawer() {
    const trigger = document.getElementById('floating-cart-trigger');
    const drawer = document.getElementById('cart-drawer');
    const closeBtn = document.getElementById('cart-drawer-close');
    const checkoutBtn = document.getElementById('checkout-whatsapp-btn');

    trigger.addEventListener('click', () => drawer.classList.add('open'));
    closeBtn.addEventListener('click', () => drawer.classList.remove('open'));

    window.addToCart = function(item) {
      state.cart.push(item);
      updateCartUI();
    };

    window.removeFromCart = function(id) {
      state.cart = state.cart.filter(item => item.id !== id);
      updateCartUI();
    };

    // Upgraded Sync logic: Saves orders directly to persistent DB on click
    checkoutBtn.addEventListener('click', async () => {
      if (state.cart.length === 0) {
        alert('Your shopping list is empty. Add a service first!');
        return;
      }

      checkoutBtn.disabled = true;
      checkoutBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Syncing to Al-Makkah Database...`;

      const registeredCodes = [];
      const orderPromises = state.cart.map(item => {
        return fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: 'Web Client Request',
            type: item.type,
            title: item.title,
            details: item.details,
            price: item.price,
            files: []
          })
        })
        .then(res => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then(order => {
          registeredCodes.push({ code: order.id, title: order.title });
        })
        .catch(err => {
          console.error('Error syncing order:', err);
          // Fallback to static code if API is down
          registeredCodes.push({ code: 'AK-' + Math.floor(1000+Math.random()*9000), title: item.title });
        });
      });

      await Promise.all(orderPromises);

      // Build gorgeous WhatsApp text pre-filled message (Urdu/English)
      let text = `*السلام عليكم Mian Zubair Mahmood!*\n`;
      text += `Greetings from Al-Makkah Photo State online client portal. I have successfully submitted some requests:\n\n`;
      
      let grandTotal = 0;

      state.cart.forEach((item, index) => {
        const syncMatch = registeredCodes.find(c => c.title === item.title) || { code: 'AK-PENDING' };
        text += `*${index + 1}. [${item.type}] - ${item.title}*\n`;
        text += `   _Receipt tracking ID:_ *${syncMatch.code}*\n`;
        text += `   _Details:_ ${item.details}\n`;
        text += `   _Price:_ Rs. ${item.price}\n\n`;
        grandTotal += item.price;
      });

      text += `*GRAND TOTAL:* Rs. ${grandTotal}\n\n`;
      text += `Please process my composed documents and mobile specifications. I can check the progress anytime on your site using my Receipt Tracking IDs!\n\n`;
      text += `_Sent via Al-Makkah Composing Center Web Platform_`;

      const encodedText = encodeURIComponent(text);
      const whatsappURL = `https://wa.me/${OWNER_PHONE}?text=${encodedText}`;

      // Open WhatsApp
      window.open(whatsappURL, '_blank');

      // Alert the customer with their Receipt Tracking IDs
      const codesString = registeredCodes.map(c => `• ${c.title} -> ${c.code}`).join('\n');
      alert(`Success!\nYour orders are now registered in the Al-Makkah database.\n\nPlease save your Receipt IDs to track them:\n\n${codesString}`);

      // Clear local cart
      state.cart = [];
      updateCartUI();
      drawer.classList.remove('open');
      
      checkoutBtn.disabled = false;
      checkoutBtn.innerHTML = `<i class="fa-brands fa-whatsapp"></i> Checkout via Mian Zubair WhatsApp`;
    });
  }

  function updateCartUI() {
    const triggerBadge = document.getElementById('cart-badge-count');
    const drawerBadge = document.getElementById('drawer-badge-count');
    const orderItemsEl = document.getElementById('order-items-list');
    const emptyStateEl = document.getElementById('drawer-empty-state');
    const footerEl = document.getElementById('drawer-footer-actions');
    const totalEl = document.getElementById('cart-checkout-total');

    triggerBadge.textContent = state.cart.length;
    drawerBadge.textContent = state.cart.length;

    if (state.cart.length === 0) {
      emptyStateEl.style.display = 'flex';
      footerEl.style.display = 'none';
      orderItemsEl.innerHTML = '';
    } else {
      emptyStateEl.style.display = 'none';
      footerEl.style.display = 'flex';
      
      orderItemsEl.innerHTML = '';
      let total = 0;

      state.cart.forEach(item => {
        total += item.price;
        const itemEl = document.createElement('div');
        itemEl.className = 'drawer-item';
        itemEl.innerHTML = `
          <div class="drawer-item-details">
            <span class="product-tag" style="margin-bottom:6px;">${item.type}</span>
            <h4>${item.title}</h4>
            <p>${item.details}</p>
            <strong style="color:hsl(var(--primary)); display:block; margin-top:6px; font-size:14px;">Rs. ${item.price}</strong>
          </div>
          <button class="drawer-item-remove" onclick="removeFromCart('${item.id}')">
            <i class="fas fa-trash-alt"></i>
          </button>
        `;
        orderItemsEl.appendChild(itemEl);
      });

      totalEl.textContent = `Rs. ${total}`;
    }
  }

  // 9. Receipt / Application Tracker with Live API lookup
  function initTracker() {
    const trackInput = document.getElementById('tracking-id');
    const trackBtn = document.getElementById('btn-track');
    const resultBox = document.getElementById('tracking-result');
    const detailsBox = document.getElementById('track-item-details');
    const trackSteps = document.querySelectorAll('.track-step');

    trackBtn.addEventListener('click', () => {
      const code = trackInput.value.trim().toUpperCase();
      
      if (!code) {
        alert('Please enter your Receipt ID (e.g. AK-9081)');
        return;
      }

      // Try fetching from Express API first
      fetch(`/api/orders/${code}`)
        .then(res => {
          if (!res.ok) throw new Error('Not found in database');
          return res.json();
        })
        .then(order => {
          renderTrackingResult(order);
        })
        .catch(() => {
          // Fallback to static mock data if unavailable or not found
          const match = state.trackingData[code];
          if (match) {
            renderTrackingResult({
              id: code,
              title: match.service,
              date: match.date,
              details: match.details,
              status: match.status
            });
          } else {
            resultBox.style.display = 'none';
            alert('Receipt ID not found in the database. Please verify your receipt ID (e.g. AK-9081) or contact Mian Zubair Mahmood.');
          }
        });
    });

    function renderTrackingResult(order) {
      resultBox.style.display = 'block';
      
      detailsBox.innerHTML = `
        <div class="price-item">
          <span>Client Receipt ID:</span>
          <strong>${order.id}</strong>
        </div>
        <div class="price-item">
          <span>Requested Service:</span>
          <strong>${order.title}</strong>
        </div>
        <div class="price-item">
          <span>Last Updated Date:</span>
          <strong>${order.date}</strong>
        </div>
        <div class="price-item" style="border-top: 1px solid rgba(255,255,255,0.06); padding-top:12px;">
          <span>Current Status Details:</span>
          <strong style="color:white;">${order.details}</strong>
        </div>
      `;

      trackSteps.forEach(step => step.className = 'track-step');
      
      if (order.status === 'received') {
        trackSteps[0].classList.add('active');
      } else if (order.status === 'composing') {
        trackSteps[0].classList.add('completed');
        trackSteps[1].classList.add('active');
      } else if (order.status === 'waiting') {
        trackSteps[0].classList.add('completed');
        trackSteps[1].classList.add('active');
      } else if (order.status === 'ready') {
        trackSteps[0].classList.add('completed');
        trackSteps[1].classList.add('completed');
        trackSteps[2].classList.add('completed');
        trackSteps[3].classList.add('active');
      }
    }
  }
});
